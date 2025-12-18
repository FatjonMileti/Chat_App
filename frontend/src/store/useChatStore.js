import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

  isTypingUsers: new Set(),

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },
  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    try {
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        messageData,
      );
      set({ messages: [...messages, res.data] });
    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;

    socket.on("newMessage", (newMessage) => {
      const { selectedUser, users } = get();
      if (selectedUser && newMessage.senderId === selectedUser._id) {
        set({
          messages: [...get().messages, newMessage],
        });
      } else {
        // Increment unread count for the sender
        set((state) => {
          const updatedUsers = state.users.map((user) =>
            user._id === newMessage.senderId
              ? { ...user, unreadCount: (user.unreadCount || 0) + 1 }
              : user
          );
          const sender = updatedUsers.find(u => u._id === newMessage.senderId);
          if (sender) {
            toast(`New message from ${sender.fullName}`);
          }
          return { users: updatedUsers };
        });
      }
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("newMessage");
  },

  setSelectedUser: (selectedUser) => {
    set((state) => ({
      selectedUser,
      users: selectedUser ? state.users.map((user) =>
        user._id === selectedUser._id ? { ...user, unreadCount: 0 } : user
      ) : state.users,
    }));
  },

  subscribeToTyping: () => {
    const socket = useAuthStore.getState().socket;

    socket.on("userTyping", ({ userId }) => {
      set((state) => {
        const updated = new Set(state.typingUsers);
        updated.add(userId);
        return { typingUsers: updated };
      });
    });

    socket.on("userStopTyping", ({ userId }) => {
      set((state) => {
          const updated = new Set(state.typingUsers);
          updated.delete(userId);
          return { typingUsers: updated };
        });
    });
  },

  unsubscribeFromTyping: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("userTyping");
    socket.off("userStopTyping");
  },
}));
