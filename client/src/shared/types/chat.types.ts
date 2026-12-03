export type ChatType = "PRIVATE" | "GROUP" | "PUBLIC";

export type ChatUser = {
  id: string;
  username: string;
  avatar: string | null;
};

export type Message = {
  id: string;
  content: string;
  media: string | null;
  sendTime: string;
  chatId: string;
  sender: {
    id: string;
    username: string;
    avatar: string | null;
  };
};

export type ChatPreviewMessage = {
  id: string;
  content: string;
  sendTime: string;
};

export type Chat = {
  id: string;
  signature?: string | null;
  type: ChatType;
  name: string | null;
  avatar: string | null;
  latestMessage: ChatPreviewMessage | null;
  users: ChatUser[];
};
