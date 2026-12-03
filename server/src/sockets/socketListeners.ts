import { createSocketError } from "#shared/errors/SocketError.js";
import * as chatQueries from "#features/chat/chat.queries.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";
import { AuthorizationError } from "#shared/errors/AuthorizationError.js";
import { textCensor, profanityMatcher } from "#shared/services/textCensor.js";
import { isUserAuthorizedForChat } from "#features/chat/chat.services.js";
import type { Socket } from "socket.io";
import type { SocketError } from "#shared/errors/SocketError.js";

type SocketCallback = (result?: SocketError) => void;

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
    if (
      !chatId ||
      !content ||
      content.length > 250 ||
      content.trim().length <= 0
    ) {
      throw Error("Payload error");
    }
    // Verify if user is authorized to message
    const chat = await chatQueries.getChatMetadata(chatId);
    if (!chat) throw new DatabaseError("Unable to create message", 404);
    if (!isUserAuthorizedForChat(chat, socket.data.user.id)) {
      throw new AuthorizationError("Unable to create message");
    }
    const censoredContent = textCensor.applyTo(
      content.trim(),
      profanityMatcher.getAllMatches(content.trim()),
    );
    const message = await chatQueries.createChatMessage(
      chatId,
      socket.data.user.id,
      censoredContent,
    );

    socket.to(chatId).emit("receive_message", message);
    socket.emit("receive_message", message);
    callback?.();
  } catch (err) {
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
  handleDisconnecting,
  handleDisconnect,
};
