import { CreateChatModalView } from "@/features/chat/components/CreateChatModal/CreateChatModalView.js";
import { data, useNavigate } from "react-router";
import { useUsers } from "@/features/users/hooks/useUsers.js";
const CreateChatModalContainer = ({ open = false, closeModal }) => {
  const navigate = useNavigate();
  const { users, isLoading: isLoadingUsers } = useUsers();

  const handleCreateChat = async () => {
    closeModal();
    navigate(`/chat/`);
  };

  return (
    <CreateChatModalView
      open={open}
      closeModal={closeModal}
      users={users}
      isLoadingUsers={isLoadingUsers}
      onCreateChat={handleCreateChat}
    />
  );
};

export { CreateChatModalContainer };
