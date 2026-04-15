import type { ApiResponse } from "../types/api";

const DEFAULT_API_BASE_URL = "https://localhost:5001";

export const API_BASE_URL: string =
  (import.meta as any).env?.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string | null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (options.token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${options.token}`;
  }

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");

  if (!isJson) {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    // Endpoints that return no content
    return undefined as T;
  }

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    const error = new Error(
      payload.message || `Request failed with status ${response.status}`
    ) as Error & { errors?: string[] };

    if (payload.errors) {
      error.errors = payload.errors;
    }

    throw error;
  }

  return payload.data;
}
