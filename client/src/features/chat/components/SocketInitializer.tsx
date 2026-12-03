import { useEffect } from "react";
import { useAuthStore } from "@/features/auth/stores/auth.store.js";
import { useSocketStore } from "@/features/chat/stores/socket.store.js";

const SocketInitializer = () => {
  const userId = useAuthStore((state) => state.user?.id);

  const connectSocket = useSocketStore((state) => state.connectSocket);

  const disconnectSocket = useSocketStore((state) => state.disconnectSocket);

  useEffect(() => {
    if (!userId) {
      disconnectSocket();
      return;
    }

    connectSocket();

    return () => disconnectSocket();
  }, [userId, connectSocket, disconnectSocket]);

  return null;
};

export { SocketInitializer };
