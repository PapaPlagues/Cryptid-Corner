import { useCallback, useEffect } from "react";
import { fetchChats } from "@/features/chat/api/chat.api.js";
import { useChatsStore } from "@/features/chat/stores/chats.store.js";
import { useApiHandler } from "@/shared/hooks/useApiHandler.js";

const useChats = () => {
  const chats = useChatsStore((state) => state.chats);
  const setChats = useChatsStore((state) => state.setChats);

  const { handleApiCall, isLoading } = useApiHandler();

  const getChats = useCallback(
    async (signal?: AbortSignal) => {
      const data = await handleApiCall(
        "Unable to fetch chats",
        fetchChats,
        signal,
      );

      if (!signal?.aborted) setChats(data);
    },
    [handleApiCall, setChats],
  );

  const refetch = useCallback(() => getChats(), [getChats]);

  useEffect(() => {
    const controller = new AbortController();

    getChats(controller.signal);

    return () => controller.abort();
  }, [getChats]);

  return { chats, isLoading, refetch };
};

export { useChats };
