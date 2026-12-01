import { apiRequest } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { LoginInput } from "./schema";
import type { User } from "./types";

export const authApi = {
  login: (body: LoginInput) =>
    apiRequest<ApiResponse<User>>("/auth/login", { method: "POST", body }),
  logout: () => apiRequest<void>("/auth/logout", { method: "POST" }),
  me: (signal?: AbortSignal) => apiRequest<ApiResponse<User>>("/auth/me", { signal }),
};
