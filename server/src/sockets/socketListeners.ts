import { createSocketError } from "#shared/errors/SocketError.js";
import * as chatQueries from "#features/chat/chat.queries.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";
import { AuthorizationError } from "#shared/errors/AuthorizationError.js";
import { textCensor, profanityMatcher } from "#shared/services/textCensor.js";
import { isUserAuthorizedForChat } from "#features/chat/chat.services.js";
import {
  deleteMessageMedia,
  getSignedMessageMediaUrl,
  uploadMessageMedia,
} from "#shared/adapters/supabase.client.js";
import type { Socket } from "socket.io";
import type { SocketError } from "#shared/errors/SocketError.js";

type SocketCallback = (result?: SocketError) => void;

const toImageBuffer = (data: unknown): Buffer => {
  if (Buffer.isBuffer(data)) return data;
  if (data instanceof ArrayBuffer) return Buffer.from(data);
  if (ArrayBuffer.isView(data)) {
    return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  }
  throw new Error("Image payload is invalid");
};

const validateMessageContent = (chatId: string, content: string): void => {
  if (
    typeof chatId !== "string" ||
    !chatId ||
    typeof content !== "string" ||
    !content ||
    content.length > 1000 ||
    content.trim().length <= 0
  ) {
    throw new Error("Payload error");
  }
};

const getAuthorizedChat = async (socket: Socket, chatId: string) => {
  const chat = await chatQueries.getChatMetadata(chatId);
  if (!chat) throw new DatabaseError("Unable to create message", 404);
  if (!isUserAuthorizedForChat(chat, socket.data.user.id)) {
    throw new AuthorizationError("Unable to create message");
  }
};

const getCensoredContent = (content: string): string => {
  const trimmedContent = content.trim();
  return textCensor.applyTo(
    trimmedContent,
    profanityMatcher.getAllMatches(trimmedContent),
  );
};

const emitMessage = (socket: Socket, chatId: string, message: unknown) => {
  socket.to(chatId).emit("receive_message", message);
  socket.emit("receive_message", message);
};

const handleJoinRoom = async (
  socket: Socket,
  room: string,
  callback?: SocketCallback,
) => {
  if (!room) {
    callback?.(createSocketError(`Unable to join room id: ${room}`));
    return;
  }

  try {
    const chat = await chatQueries.getChatMetadata(room);

    if (!chat || !isUserAuthorizedForChat(chat, socket.data.user.id)) {
      callback?.(createSocketError("Unable to join chat"));
      return;
    }
  } catch (error) {
    console.error("Unable to verify chat room membership", error);
    callback?.(createSocketError("Unable to join chat"));
    return;
  }

  // leave all rooms besides [room: socket.id]
  socket.rooms.forEach((room) => {
    if (room != socket.id) {
      socket.leave(room);
      console.log(`${socket.id} has left room: ${room}`);
    }
  });
  socket.join(room);
  console.log(`${socket.id} joined room ${room}`);
};

const handleSendMessage = async (
  socket: Socket,
  chatId: string,
  content: string,
  callback?: SocketCallback,
) => {
  try {
    validateMessageContent(chatId, content);
    await getAuthorizedChat(socket, chatId);
    const message = await chatQueries.createChatMessage(
      chatId,
      socket.data.user.id,
      getCensoredContent(content),
    );

    emitMessage(socket, chatId, message);
    callback?.();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to send message";
    callback?.(createSocketError(message));
  }
};

const handleSendMessageWithImage = async (
  socket: Socket,
  chatId: string,
  content: string,
  imageData: unknown,
  callback?: SocketCallback,
) => {
  let messageId: string | null = null;
  let mediaPath: string | null = null;

  try {
    validateMessageContent(chatId, content);
    await getAuthorizedChat(socket, chatId);

    const imageBuffer = toImageBuffer(imageData);
    const message = await chatQueries.createChatMessage(
      chatId,
      socket.data.user.id,
      getCensoredContent(content),
    );
    messageId = message.id;
    mediaPath = await uploadMessageMedia(chatId, message.id, imageBuffer);

    const messageWithMedia = await chatQueries.updateChatMessageMedia(
      message.id,
      mediaPath,
    );
    const messageForChat = {
      ...messageWithMedia,
      media: await getSignedMessageMediaUrl(mediaPath),
    };

    emitMessage(socket, chatId, messageForChat);
    callback?.();
  } catch (err) {
    if (mediaPath) {
      try {
        await deleteMessageMedia(mediaPath);
      } catch (cleanupError) {
        console.error("Unable to clean up failed message image", cleanupError);
      }
    }

    if (messageId) {
      try {
        await chatQueries.deleteChatMessage(messageId);
      } catch (cleanupError) {
        console.error("Unable to clean up incomplete chat message", cleanupError);
      }
    }

    const message =
      err instanceof Error ? err.message : "Unable to send message";
    callback?.(createSocketError(message));
  }
};

const handleDisconnecting = (socket: Socket) => {
  socket.rooms.forEach((room) => {
    socket.leave(room);
    console.log(`${socket.id} has left room: ${room}`);
  });
};

const handleDisconnect = (socket: Socket) => {
  console.log(`${socket.id} has disconnected`);
};

export {
  handleJoinRoom,
  handleSendMessage,
  handleSendMessageWithImage,
  handleDisconnecting,
  handleDisconnect,
};
