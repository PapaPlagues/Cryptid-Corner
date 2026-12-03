import { create } from "zustand";
import type { Chat } from "@/shared/types/chat.types.js";

type ChatsState = {
  chats: Chat[];
  publicChats: Chat[];
  selectedChat: Chat | null;

  setChats: (chats: Chat[]) => void;
  setPublicChats: (chats: Chat[]) => void;
  setSelectedChat: (chat: Chat | null) => void;
};

const useChatsStore = create<ChatsState>((set) => ({
  chats: [],
  publicChats: [],
  selectedChat: null,

  setChats: (chats) => set({ chats }),
  setPublicChats: (publicChats) => set({ publicChats }),
  setSelectedChat: (selectedChat) => set({ selectedChat }),
}));

export { useChatsStore };
