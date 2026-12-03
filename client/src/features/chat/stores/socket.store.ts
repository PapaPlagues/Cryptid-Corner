import { create } from "zustand";
import { io, type Socket } from "socket.io-client";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URI || import.meta.env.VITE_API_URI;

type SocketState = {
  socket: Socket | null;
  isConnected: boolean;

  connectSocket: () => void;
  disconnectSocket: () => void;
};

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,

  connectSocket: () => {
    if (get().socket) return;

    const socket = io(SERVER_URL, {
      withCredentials: true,
      autoConnect: false,
    });

    socket.on("connect", () => set({ isConnected: true }));
    socket.on("disconnect", () => set({ isConnected: false }));

    set({ socket });
    socket.connect();
  },

  disconnectSocket: () => {
    const socket = get().socket;

    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },
}));

export { useSocketStore };
