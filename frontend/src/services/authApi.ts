import { api } from "./apiClient";
import type { AuthResponse } from "../types";

export async function registerRequest(input: {
  name: string;
  username: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", input);
  return data;
}

export async function loginRequest(input: { email: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", input);
  return data;
}

export async function logoutRequest(): Promise<void> {
  await api.post("/auth/logout");
}
