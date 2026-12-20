import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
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
import type {
  ApiErrorResponse,
  LoginPayload,
  SignupPayload,
  UpdateProfilePayload,
  User,
} from "../types";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
};

interface UseAuthQueriesOptions {
  enableCheckAuth?: boolean;
}

export const useAuthQueries = ({ enableCheckAuth = false }: UseAuthQueriesOptions = {}) => {
  const queryClient = useQueryClient();
  const { setAuthUser, connectSocket, disconnectSocket } = useAuthStore();
  const { resetChatState } = useChatStore();

  const checkAuth = useQuery<User | null>({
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

  const signup = useMutation<User, unknown, SignupPayload>({
    mutationFn: signupMutation,
    onSuccess: (user) => {
      queryClient.setQueryData(["authUser"], user);
      setAuthUser(user);
      connectSocket();
      toast.success("Account created successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Signup failed"));
    },
  });

  const login = useMutation<User, unknown, LoginPayload>({
    mutationFn: loginMutation,
    onSuccess: (user) => {
      queryClient.setQueryData(["authUser"], user);
      setAuthUser(user);
      connectSocket();
      toast.success("Logged in successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Login failed"));
    },
  });

  const logout = useMutation<{ message: string }, unknown, void>({
    mutationFn: logoutMutation,
    onSuccess: () => {
      queryClient.setQueryData(["authUser"], null);
      setAuthUser(null);
      resetChatState();
      disconnectSocket();
      toast.success("Logged out successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Logout failed"));
    },
  });

  const updateProfile = useMutation<User, unknown, UpdateProfilePayload>({
    mutationFn: updateProfileMutation,
    onSuccess: (user) => {
      queryClient.setQueryData(["authUser"], user);
      setAuthUser(user);
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Profile update failed"));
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
