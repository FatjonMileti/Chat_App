import { useQuery, useMutation } from "@tanstack/react-query"
import toast from "react-hot-toast";
import {
  checkAuthQuery,
  signupMutation,
  loginMutation,
  logoutMutation,
  updateProfileMutation,
} from "../api/authApi";

import { useAuthStore } from "../store/useAuthStore";

export const useAuthQueries = () => {
  const { setAuthUser, connectSocket, disconnectSocket } = useAuthStore();

  const checkAuth = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      const user = await checkAuthQuery();
      setAuthUser(user);
      connectSocket();
      return user;
    },
    enabled: false,
    retry: false,
  });

  const signup = useMutation({
    mutationFn: signupMutation,
    onSuccess: (user) => {
      setAuthUser(user);
      connectSocket();
      toast.success("Account created successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Signup failed");
    },
  });

  const login = useMutation({
    mutationFn: loginMutation,
    onSuccess: (user) => {
      setAuthUser(user);
      connectSocket();
      toast.success("Logged in successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Login failed");
    },
  });

  const logout = useMutation({
    mutationFn: logoutMutation,
    onSuccess: () => {
      setAuthUser(null);
      disconnectSocket();
      toast.success("Logged out successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Logout failed");
    },
  });

  const updateProfile = useMutation({
    mutationFn: updateProfileMutation,
    onSuccess: (user) => {
      setAuthUser(user);
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Profile update failed");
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
