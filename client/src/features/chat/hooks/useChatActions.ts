import { useCallback } from "react";
import {
  postChats,
  patchChat,
  deleteChat,
  fetchChats,
} from "@/features/chat/api/chat.api.js";
import { useChatsStore } from "@/features/chat/stores/chats.store.js";
import { useApiHandler } from "@/shared/hooks/useApiHandler.js";

const useChatActions = () => {
  const setChats = useChatsStore((state) => state.setChats);

  const { handleApiCall, isLoading } = useApiHandler();

  const refreshChats = useCallback(async () => {
    const data = await handleApiCall("Unable to refresh chats", fetchChats);

    setChats(data);
  }, [handleApiCall, setChats]);

  const createChat = useCallback(
    async (name: string | null, userIds: string[]) => {
      const data = await handleApiCall(
        "Unable to create chat",
        postChats,
        name,
        userIds,
      );

      await refreshChats();

      return data;
    },
    [handleApiCall, refreshChats],
  );

  const renameChat = useCallback(
    async (chatId: string, name: string | null) => {
      const data = await handleApiCall(
        "Unable to rename chat",
        patchChat,
        chatId,
        name,
      );

      if (data) await refreshChats();

      return data;
    },
    [handleApiCall, refreshChats],
  );

  const removeChat = useCallback(
    async (chatId: string) => {
      const data = await handleApiCall(
        "Unable to delete chat",
        deleteChat,
        chatId,
      );

      if (data) await refreshChats();

      return data;
    },
    [handleApiCall, refreshChats],
  );

  return { createChat, renameChat, removeChat, isLoading };
};

export { useChatActions };
