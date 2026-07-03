"use client";
import { useAuthStore } from "@/store/useStore";
import { authApi, setAccessToken } from "./api";

export async function loginUser(email: string, password: string) {
  const { data } = await authApi.login({ email, password });
  setAccessToken(data.accessToken);
  useAuthStore.getState().setUser(data.user);
  return data;
}

export async function registerUser(email: string, username: string, password: string) {
  const { data } = await authApi.register({ email, username, password });
  setAccessToken(data.accessToken);
  useAuthStore.getState().setUser(data.user);
  return data;
}

export async function logoutUser() {
  try { await authApi.logout(); } catch { /* ignore */ }
  setAccessToken(null);
  useAuthStore.getState().clearUser();
}

export async function hydrateAuth() {
  try {
    const { data } = await authApi.me();
    useAuthStore.getState().setUser(data);
  } catch {
    useAuthStore.getState().clearUser();
  }
}
