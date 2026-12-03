import { CHAT_TYPE } from "#db/generated/prisma/enums.js";

type ChatUser = {
  id: string;
  username: string;
  avatar: string | null;
};

type ChatMetadata = {
  type: (typeof CHAT_TYPE)[keyof typeof CHAT_TYPE];
  name: string | null;
  avatar: string | null;
  users: ChatUser[];
};

type ChatWithLatestMessage = ChatMetadata & {
  latestMessage: unknown;
};

const isUserAuthorizedForChat = (
  chat: Pick<ChatMetadata, "type" | "users">,
  userId: string,
): boolean => {
  if (chat.type == CHAT_TYPE.PUBLIC) return true;
  const isUserInChat = chat.users.some((user) => user.id == userId);
  return isUserInChat;
};

// Formating Chat meta data object
const setAvatar = <T extends ChatMetadata>(
  userId: string,
  chat: T,
): T => {
  if (chat.users.length == 1) {
    const onlyUser = chat.users[0];
    if (onlyUser) chat.avatar = onlyUser.avatar;
  }
  if (chat.users.length == 2) {
    const otherUsers = chat.users.find((user) => user.id != userId);
    if (otherUsers) chat.avatar = otherUsers.avatar;
  }
  return chat;
};

const setChatName = <T extends ChatMetadata>(
  userId: string,
  chat: T,
): T => {
  if (!chat.name || chat.name == "") {
    const onlyUser = chat.users[0];
    chat.name =
      chat.users.length == 1 && onlyUser
        ? onlyUser.username
        : chat.users
            .filter((user) => user.id != userId)
            .map((user) => user.username)
            .join(", ");
  }
  return chat;
};

const formatChatMetadata = <T extends ChatMetadata>(
  chat: T,
  userId: string,
): T => {
  const namedChat = setChatName(userId, chat);
  const avatarChat = setAvatar(userId, namedChat);
  return avatarChat;
};

const sortChatsByLatest = <T extends ChatWithLatestMessage>(
  chats: T[],
): T[] => {
  if (!chats || chats.length == 0) return chats;
  const messageIndex = chats.findIndex((chat) => chat.latestMessage);
  const orderedData =
    messageIndex > 0
      ? [...chats.slice(messageIndex), ...chats.slice(0, messageIndex)]
      : chats;
  return orderedData;
};

export { isUserAuthorizedForChat, formatChatMetadata, sortChatsByLatest };
