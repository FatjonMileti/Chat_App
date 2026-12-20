import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  checkAuthQuery,
  signupMutation,
  loginMutation,
  logoutMutation,
  updateProfileMutation,
} from "../api/authApi";

import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

export const useAuthQueries = ({ enableCheckAuth = false } = {}) => {
  const queryClient = useQueryClient();
  const { setAuthUser, connectSocket, disconnectSocket } = useAuthStore();
  const { resetChatState } = useChatStore();

  const checkAuth = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      try {
        const user = await checkAuthQuery();
        setAuthUser(user);
        connectSocket();
        return user;
      } catch {
        setAuthUser(null);
        disconnectSocket();
        return null;
      }
    },
    enabled: enableCheckAuth,
    retry: false,
    staleTime: Infinity,
  });

  const signup = useMutation({
    mutationFn: signupMutation,
    onSuccess: (user) => {
      queryClient.setQueryData(["authUser"], user);
      setAuthUser(user);
      connectSocket();
      toast.success("Account created successfully");
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Signup failed");
    },
  });

  const login = useMutation({
    mutationFn: loginMutation,
    onSuccess: (user) => {
      queryClient.setQueryData(["authUser"], user);
      setAuthUser(user);
      connectSocket();
      toast.success("Logged in successfully");
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Login failed");
    },
  });

  const logout = useMutation({
    mutationFn: logoutMutation,
    onSuccess: () => {
      queryClient.setQueryData(["authUser"], null);
      setAuthUser(null);
      resetChatState();
      disconnectSocket();
      toast.success("Logged out successfully");
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Logout failed");
    },
  });

  const updateProfile = useMutation({
    mutationFn: updateProfileMutation,
    onSuccess: (user) => {
      queryClient.setQueryData(["authUser"], user);
      setAuthUser(user);
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Profile update failed");
    },
  });

  return {
    checkAuth,
    signup,
    login,
    logout,
    updateProfile,
  };
};
