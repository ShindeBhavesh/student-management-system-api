import { apiRequest } from "./client";
import type { LoginResponse } from "../types/api";

export async function login(username: string, password: string) {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: { username, password },
  });
}
