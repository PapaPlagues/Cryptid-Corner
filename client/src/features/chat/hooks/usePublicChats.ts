import { useCallback, useEffect } from "react";
import { fetchPublicChats } from "@/features/chat/api/chat.api.js";
import { useChatsStore } from "@/features/chat/stores/chats.store.js";
import { useApiHandler } from "@/shared/hooks/useApiHandler.js";

const usePublicChats = () => {
  const publicChats = useChatsStore((state) => state.publicChats);
  const setPublicChats = useChatsStore((state) => state.setPublicChats);

  const { handleApiCall, isLoading } = useApiHandler();

  const getPublicChats = useCallback(
    async (signal?: AbortSignal) => {
      const data = await handleApiCall(
        "Unable to fetch public chats",
        fetchPublicChats,
        signal,
      );

      if (!signal?.aborted) setPublicChats(data);
    },
    [handleApiCall, setPublicChats],
  );

  const refetch = useCallback(() => getPublicChats(), [getPublicChats]);

  useEffect(() => {
    const controller = new AbortController();

    getPublicChats(controller.signal);

    return () => controller.abort();
  }, [getPublicChats]);

  return { publicChats, isLoading, refetch };
};

export { usePublicChats };
