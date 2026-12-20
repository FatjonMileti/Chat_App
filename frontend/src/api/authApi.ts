import { axiosInstance } from "../lib/axios";
import type {
  LoginPayload,
  SignupPayload,
  UpdateProfilePayload,
  User,
} from "../types";

export const checkAuthQuery = async (): Promise<User> => {
  const res = await axiosInstance.get<User>("/auth/check");
  return res.data;
};

export const signupMutation = async (data: SignupPayload): Promise<User> => {
  const res = await axiosInstance.post<User>("/auth/signup", data);
  return res.data;
};

export const loginMutation = async (data: LoginPayload): Promise<User> => {
  const res = await axiosInstance.post<User>("/auth/login", data);
  return res.data;
};

export const logoutMutation = async (): Promise<{ message: string }> => {
  const res = await axiosInstance.post<{ message: string }>("/auth/logout");
  return res.data;
};

export const updateProfileMutation = async (
  data: UpdateProfilePayload
): Promise<User> => {
  const res = await axiosInstance.put<User>("/auth/update-profile", data);
  return res.data;
};
