import { prisma } from "#db/prisma/prisma.js";
import { CHAT_TYPE } from "#db/generated/prisma/enums.js";
import {
  CHATS_SELECT,
  CHAT_META_DATA_SELECT,
  MESSAGE_SELECT,
  CHAT_MESSAGES_SELECT,
} from "#features/chat/chats.select.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";

// Chats
const getChats = async (userId: string) => {
  try {
    const data = await prisma.chat.findMany({
      where: {
        users: {
          some: {
            id: userId,
          },
        },
      },
      orderBy: {
        latestMessage: {
          sendTime: "desc",
        },
      },
      select: CHATS_SELECT,
    });
    return data;
  } catch (err) {
    throw new DatabaseError("Unable to retrieve chats");
  }
};

// Chat
const createChat = async (name: string | null, userIdArray: string[]) => {
  try {
    const sortedIds = userIdArray.sort();
    const signature = sortedIds.join(":");
    const userIdObjectArray = sortedIds.map((id) => ({ id }));
    const type = userIdArray.length > 2 ? CHAT_TYPE.GROUP : CHAT_TYPE.PRIVATE;
    const avatar =
      userIdArray.length > 2
        ? (process.env.SUPABASE_DEFAULT_GROUP_CHAT_AVATAR ?? null)
        : null;

    const chat = await prisma.chat.create({
      data: {
        name,
        type,
        avatar,
        signature,
        users: { connect: userIdObjectArray },
      },
      select: CHATS_SELECT,
    });
    return chat;
  } catch (err) {
    throw new DatabaseError("Unable to create chat");
  }
};

const getChatBySignature = async (
  userIdArray: string[] | null | undefined,
) => {
  try {
    if (!userIdArray || !Array.isArray(userIdArray)) return null;
    const signature = userIdArray.sort().join(":");
    const chat = await prisma.chat.findFirst({
      where: {
        signature,
      },
    });
    return chat;
  } catch (err) {
    throw new DatabaseError("Unable to create chat");
  }
};

const getChatMetadata = async (chatId: string) => {
  try {
    const data = await prisma.chat.findFirst({
      where: {
        id: chatId,
      },
      select: CHAT_META_DATA_SELECT,
    });
    return data;
  } catch (err) {
    throw new DatabaseError("Unable to retrieve chat meta data");
  }
};

const updateChatName = async (
  chatId: string,
  name: string | null,
  userId: string,
) => {
  try {
    const chat = await prisma.chat.update({
      where: {
        id: chatId,
        users: {
          some: {
            id: userId,
          },
        },
      },
      data: {
        name,
      },
    });
    return chat;
  } catch (err) {
    throw new DatabaseError("Unable to update chat");
  }
};

const deleteChat = async (chatId: string) => {
  try {
    const data = await prisma.chat.delete({
      where: {
        id: chatId,
      },
      select: CHATS_SELECT,
    });
    return data;
  } catch (err) {
    throw new DatabaseError("Unable to delete chat");
  }
};

// Messages
const createChatMessage = async (
  chatId: string,
  senderId: string,
  content: string,
) => {
  try {
    const message = await prisma.message.create({
      data: {
        chatId,
        senderId,
        content,
        latestMessage: {
          connect: {
            id: chatId,
          },
        },
      },
      select: MESSAGE_SELECT,
    });
    return message;
  } catch (err) {
    throw new DatabaseError("Unable to create message");
  }
};

const updateChatMessageMedia = async (
  messageId: string,
  media: string,
) => {
  try {
    return await prisma.message.update({
      where: { id: messageId },
      data: { media },
      select: MESSAGE_SELECT,
    });
  } catch (err) {
    console.error(err);
    throw new DatabaseError("Unable to save message image");
  }
};

const deleteChatMessage = async (messageId: string) => {
  try {
    return await prisma.message.delete({
      where: { id: messageId },
    });
  } catch (err) {
    console.error(err);
    throw new DatabaseError("Unable to remove incomplete message");
  }
};

const getChatMessages = async (chatId: string) => {
  try {
    const data = await prisma.chat.findFirst({
      where: {
        id: chatId,
      },
      select: CHAT_MESSAGES_SELECT,
    });
    return data;
  } catch (err) {
    throw new DatabaseError("Unable to retrieve chat messages");
  }
};

export {
  getChats,
  createChat,
  getChatBySignature,
  getChatMetadata,
  updateChatName,
  deleteChat,
  createChatMessage,
  updateChatMessageMedia,
  deleteChatMessage,
  getChatMessages,
};
