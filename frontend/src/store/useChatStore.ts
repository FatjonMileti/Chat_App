import { create } from "zustand";
import axios from "axios";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";
import type { ApiErrorResponse, Message, SendMessagePayload, User } from "../types";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || error.response?.data?.error || fallback;
  }
  return fallback;
};

interface ChatState {
  messages: Message[];
  users: User[];
  selectedUser: User | null;
  isUsersLoading: boolean;
  isMessagesLoading: boolean;
  isSendingMessage: boolean;
  typingUsers: Set<string>;
  getUsers: () => Promise<void>;
  getMessages: (userId: string) => Promise<void>;
  sendMessage: (messageData: SendMessagePayload) => Promise<boolean>;
  subscribeToMessages: () => void;
  unsubscribeFromMessages: () => void;
  setSelectedUser: (selectedUser: User | null) => void;
  subscribeToTyping: () => void;
  unsubscribeFromTyping: () => void;
  resetChatState: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  isSendingMessage: false,
  typingUsers: new Set<string>(),

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get<User[]>("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load contacts"));
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    if (!userId) return;
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get<Message[]>(`/messages/${userId}`);
      // Ignore stale responses if the user switched chats while loading
      if (get().selectedUser?._id === userId) {
        set({ messages: res.data });
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load messages"));
    } finally {
      if (get().selectedUser?._id === userId) {
        set({ isMessagesLoading: false });
      }
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser } = get();
    if (!selectedUser) return false;

    set({ isSendingMessage: true });
    try {
      const res = await axiosInstance.post<Message>(
        `/messages/send/${selectedUser._id}`,
        messageData
      );
      set((state) => ({
        messages:
          state.selectedUser?._id === selectedUser._id
            ? [...state.messages, res.data]
            : state.messages,
      }));
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to send message"));
      return false;
    } finally {
      set({ isSendingMessage: false });
    }
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("newMessage");
    socket.off("messagesRead");

    socket.on("newMessage", (newMessage: Message) => {
      const { selectedUser } = get();
      if (selectedUser && newMessage.senderId === selectedUser._id) {
        set((state) => ({
          messages: [...state.messages, newMessage],
        }));
        // Mark the newly received message as read while this chat is open
        axiosInstance.patch(`/messages/read/${selectedUser._id}`).catch(() => {});
      } else {
        // Increment unread count for the sender
        set((state) => {
          const updatedUsers = state.users.map((user) =>
            user._id === newMessage.senderId
              ? { ...user, unreadCount: (user.unreadCount || 0) + 1 }
              : user
          );
          const sender = updatedUsers.find((u) => u._id === newMessage.senderId);
          if (sender) {
            toast(`New message from ${sender.fullName}`);
          }
          return { users: updatedUsers };
        });
      }
    });

    socket.on("messagesRead", ({ byUserId }: { byUserId: string }) => {
      const { selectedUser } = get();
      if (selectedUser && byUserId === selectedUser._id) {
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.receiverId === byUserId ? { ...msg, read: true } : msg
          ),
        }));
      }
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("newMessage");
    socket.off("messagesRead");
  },

  setSelectedUser: (selectedUser) => {
    set((state) => ({
      selectedUser,
      messages: selectedUser?._id === state.selectedUser?._id ? state.messages : [],
      users: selectedUser
        ? state.users.map((user) =>
            user._id === selectedUser._id ? { ...user, unreadCount: 0 } : user
          )
        : state.users,
    }));
  },

  subscribeToTyping: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("userTyping");
    socket.off("userStopTyping");

    socket.on("userTyping", ({ userId }: { userId: string }) => {
      set((state) => {
        const updated = new Set(state.typingUsers);
        updated.add(userId);
        return { typingUsers: updated };
      });
    });

    socket.on("userStopTyping", ({ userId }: { userId: string }) => {
      set((state) => {
        const updated = new Set(state.typingUsers);
        updated.delete(userId);
        return { typingUsers: updated };
      });
    });
  },

  unsubscribeFromTyping: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("userTyping");
    socket.off("userStopTyping");
  },

  resetChatState: () => {
    set({
      messages: [],
      users: [],
      selectedUser: null,
      isUsersLoading: false,
      isMessagesLoading: false,
      isSendingMessage: false,
      typingUsers: new Set<string>(),
    });
  },
}));
