import { CreateChatModalView } from "@/features/chat/components/CreateChatModal/CreateChatModalView.js";
import { useNavigate } from "react-router";
import { useUsers } from "@/features/users/hooks/useUsers.js";
import { useChatActions } from "@/features/chat/hooks/useChatActions.js";

type CreateChatModalContainerProps = {
  open?: boolean;
  closeModal: () => void;
};

const CreateChatModalContainer = ({
  open = false,
  closeModal,
}: CreateChatModalContainerProps) => {
  const navigate = useNavigate();
  const { users, isLoading: isLoadingUsers } = useUsers(open);
  const { createChat, isLoading: isCreatingChat } = useChatActions();

  const handleCreateChat = async (name: string, userIds: string[]) => {
    const chat = await createChat(name.trim() || null, userIds);
    closeModal();
    navigate(`/chat/${chat.id}`);
  };

  return (
    <CreateChatModalView
      open={open}
      closeModal={closeModal}
      users={users}
      isLoadingUsers={isLoadingUsers}
      isCreatingChat={isCreatingChat}
      onCreateChat={handleCreateChat}
    />
  );
};

export { CreateChatModalContainer };
