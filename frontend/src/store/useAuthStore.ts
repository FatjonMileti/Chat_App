import { create } from "zustand";
import { io, type Socket } from "socket.io-client";
import type { User } from "../types";

const BASE_URL = "/";

interface AuthState {
  authUser: User | null;
  onlineUsers: string[];
  socket: Socket | null;
  setAuthUser: (user: User | null) => void;
  connectSocket: () => void;
  disconnectSocket: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  authUser: null,
  onlineUsers: [],
  socket: null,

  setAuthUser: (user) => set({ authUser: user }),

  connectSocket: () => {
    const { authUser, socket: existingSocket } = get();
    if (!authUser) return;
    if (existingSocket?.connected) return;

    if (existingSocket) {
      existingSocket.disconnect();
    }

    const socket = io(BASE_URL, {
      withCredentials: true,
      reconnectionAttempts: 5,
    });

    socket.on("getOnlineUsers", (users: unknown) => {
      if (Array.isArray(users)) {
        set({ onlineUsers: users.map(String) });
      }
    });

    socket.on("connect_error", (err: Error) => {
      console.error("Socket connection error:", err.message);
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
    }
    set({ socket: null, onlineUsers: [] });
  },
}));
