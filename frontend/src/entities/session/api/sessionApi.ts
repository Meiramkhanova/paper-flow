import { api } from "@/shared/api/http";
import type { AuthResponse, User } from "../model/types";

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload extends SignInPayload {
  username: string;
  fullName: string;
  institution: string;
}

export const signIn = async (payload: SignInPayload) => {
  const { data } = await api.post<AuthResponse>("/auth/login", payload);
  return data;
};

export const signUp = async (payload: SignUpPayload) => {
  const { data } = await api.post<AuthResponse>("/auth/signup", payload);
  return data;
};

export const getMe = async () => {
  const { data } = await api.get<User>("/auth/me");
  return data;
};
