import { USER_SELECT_BASIC } from "#features/users/user.select.js";

const CHATS_SELECT = {
  id: true,
  name: true,
  type: true,
  avatar: true,
  latestMessage: {
    select: {
      id: true,
      content: true,
      sendTime: true,
    },
  },
  users: {
    select: USER_SELECT_BASIC,
  },
};

const CHAT_META_DATA_SELECT = {
  id: true,
  name: true,
  type: true,
  avatar: true,
  users: {
    select: USER_SELECT_BASIC,
  },
};

const MESSAGE_SELECT = {
  id: true,
  content: true,
  media: true,
  sendTime: true,
  chatId: true,
  sender: {
    select: {
      id: true,
      username: true,
      avatar: true,
    },
  },
};

const CHAT_MESSAGES_SELECT = {
  type: true,
  messages: {
    select: MESSAGE_SELECT,
    orderBy: {
      sendTime: "asc" as const,
    },
  },
  users: {
    select: USER_SELECT_BASIC,
  },
};

export {
  CHATS_SELECT,
  CHAT_META_DATA_SELECT,
  MESSAGE_SELECT,
  CHAT_MESSAGES_SELECT,
};
