import { ChatView } from "@/features/chat/components/Chat/ChatView.js";
import { useChatMessages } from "@/features/chat/hooks/useChatMessages.js";
import { useChatsStore } from "@/features/chat/stores/chats.store.js";
import { useParams } from "react-router";

const ChatContainer = () => {
  const { chatId = "" } = useParams();
  const chats = useChatsStore((state) => state.chats);
  const publicChats = useChatsStore((state) => state.publicChats);
  const chat = [...chats, ...publicChats].find((item) => item.id === chatId);
  const { messages, isLoading, isConnected, sendMessage } =
    useChatMessages(chatId);

  return (
    <ChatView
      chat={chat ?? null}
      messages={messages}
      isLoading={isLoading}
      isConnected={isConnected}
      onSendMessage={sendMessage}
    />
  );
};

export { ChatContainer };
