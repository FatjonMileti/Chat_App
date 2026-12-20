export interface User {
  _id: string;
  fullName: string;
  email: string;
  profilePic?: string;
  createdAt?: string;
  updatedAt?: string;
  token?: string;
  unreadCount?: number;
}

export interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  text?: string;
  image?: string;
  read: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  profilePic: string;
}

export interface SendMessagePayload {
  text?: string;
  image?: string | null;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
}
