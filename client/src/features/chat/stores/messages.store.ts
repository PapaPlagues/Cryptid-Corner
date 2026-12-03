import { create } from "zustand";
import type { Message } from "@/shared/types/chat.types.js";

type MessagesState = {
  messages: Message[];
  activeChatId: string | null;

  setMessages: (messages: Message[], chatId: string) => void;
  addMessage: (message: Message) => void;
  clearMessages: () => void;
};

const useMessagesStore = create<MessagesState>((set, get) => ({
  messages: [],
  activeChatId: null,

  setMessages: (messages, chatId) =>
    set({
      messages,
      activeChatId: chatId,
    }),

  addMessage: (message) => {
    const { messages, activeChatId } = get();

    if (message.chatId !== activeChatId) return;
    if (messages.some((item) => item.id === message.id)) return;

    set({ messages: [...messages, message] });
  },

  clearMessages: () =>
    set({
      messages: [],
      activeChatId: null,
    }),
}));

export { useMessagesStore };
