import { request } from "@/shared/api/http";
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

export const signIn = (payload: SignInPayload) =>
  request<AuthResponse>("/auth/login", { method: "POST", body: payload });

export const signUp = (payload: SignUpPayload) =>
  request<AuthResponse>("/auth/signup", { method: "POST", body: payload });

export const getMe = () => request<User>("/auth/me");
