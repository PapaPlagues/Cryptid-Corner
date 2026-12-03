import { ChatsView } from "@/features/chat/components/Chats/ChatsView.js";
import { useChats } from "@/features/chat/hooks/useChats.js";
import { usePublicChats } from "@/features/chat/hooks/usePublicChats.js";

const ChatsContainer = () => {
  const {
    chats,
    isLoading: isLoadingChats,
    refetch: refetchChats,
  } = useChats();

  const {
    publicChats,
    isLoading: isLoadingPublicChats,
    refetch: refetchPublicChats,
  } = usePublicChats();

  return (
    <ChatsView
      chats={chats}
      publicChats={publicChats}
      isLoadingChats={isLoadingChats}
      isLoadingPublicChats={isLoadingPublicChats}
      refetchChats={refetchChats}
      refetchPublicChats={refetchPublicChats}
    />
  );
};

export { ChatsContainer };
