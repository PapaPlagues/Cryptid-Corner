import { useCallback, useEffect } from "react";
import { fetchChatMessages } from "@/features/chat/api/chat.api.js";
import { useMessagesStore } from "@/features/chat/stores/messages.store.js";
import { useSocketStore } from "@/features/chat/stores/socket.store.js";
import { useApiHandler } from "@/shared/hooks/useApiHandler.js";
import type { Message } from "@/shared/types/chat.types.js";

const useChatMessages = (chatId: string) => {
  const messages = useMessagesStore((state) => state.messages);
  const activeChatId = useMessagesStore((state) => state.activeChatId);
  const setMessages = useMessagesStore((state) => state.setMessages);
  const addMessage = useMessagesStore((state) => state.addMessage);
  const clearMessages = useMessagesStore((state) => state.clearMessages);

  const socket = useSocketStore((state) => state.socket);
  const isConnected = useSocketStore((state) => state.isConnected);

  const { handleApiCall, isLoading } = useApiHandler();

  useEffect(() => {
    const controller = new AbortController();

    if (!chatId) {
      clearMessages();
      return () => controller.abort();
    }

    const getMessages = async () => {
      const chat = await handleApiCall(
        "Unable to fetch messages",
        fetchChatMessages,
        chatId,
        controller.signal,
      );

      if (!controller.signal.aborted && chat) {
        setMessages(chat.messages, chatId);
      }
    };

    void getMessages();

    return () => {
      controller.abort();
      clearMessages();
    };
  }, [chatId, handleApiCall, setMessages, clearMessages]);

  useEffect(() => {
    if (!socket || !chatId) return;

    const handleReceiveMessage = (message: Message) => {
      addMessage(message);
    };

    socket.emit("join_room", chatId);
    socket.on("receive_message", handleReceiveMessage);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
    };
  }, [socket, chatId, addMessage]);

  const sendMessage = useCallback(
    (content: string, media?: File) =>
      new Promise<void>((resolve, reject) => {
        if (!socket || !isConnected || !chatId) {
          reject(new Error("Chat is not connected."));
          return;
        }

        const handleResult = (
          result?: { status?: string; message?: string },
        ) => {
          if (result?.status === "error") {
            reject(new Error(result.message || "Unable to send message."));
            return;
          }

          resolve();
        };

        if (media) {
          void media
            .arrayBuffer()
            .then((imageData) => {
              socket.emit(
                "send_message_image",
                chatId,
                content,
                imageData,
                handleResult,
              );
            })
            .catch(reject);
          return;
        }

        socket.emit("send_message", chatId, content, handleResult);
      }),
    [socket, isConnected, chatId],
  );

  return {
    messages: activeChatId === chatId ? messages : [],
    isLoading,
    isConnected,
    sendMessage,
  };
};

export { useChatMessages };
