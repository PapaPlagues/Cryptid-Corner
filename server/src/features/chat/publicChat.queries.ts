import { prisma } from "#db/prisma/prisma.js";
import { CHAT_TYPE } from "#db/generated/prisma/enums.js";
import { CHATS_SELECT } from "#features/chat/chats.select.js";
import { DatabaseError } from "#shared/errors/DatabaseError.js";

const getPublicChats = async () => {
  try {
    const data = await prisma.chat.findMany({
      where: {
        type: CHAT_TYPE.PUBLIC,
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

const createPublicChat = async (name: string) => {
  try {
    const chat = await prisma.chat.create({
      data: {
        name,
        type: CHAT_TYPE.PUBLIC,
        avatar: process.env.SUPABASE_DEFAULT_GROUP_CHAT_AVATAR ?? null,
      },
      select: CHATS_SELECT,
    });
    return chat;
  } catch (err) {
    throw new DatabaseError("Unable to create chat");
  }
};

export { getPublicChats, createPublicChat };
