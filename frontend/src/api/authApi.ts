import { axiosInstance } from "../lib/axios";

export const checkAuthQuery = async () => {
  const res = await axiosInstance.get("/auth/check");
  return res.data;
};

export const signupMutation = async (data) => {
  const res = await axiosInstance.post("/auth/signup", data);
  return res.data;
};

export const loginMutation = async (data) => {
  const res = await axiosInstance.post("/auth/login", data);
  return res.data;
};

export const logoutMutation = async () => {
  const res = await axiosInstance.post("/auth/logout");
  return res.data;
};

export const updateProfileMutation = async (data) => {
  const res = await axiosInstance.put("/auth/update-profile", data);
  return res.data;
};
