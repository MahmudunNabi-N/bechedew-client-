import { API_URL } from "./utils";
import { getStoredToken, refreshToken, setStoredToken } from "./auth-client";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface ApiOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
  body?: unknown;
  auth?: boolean;
}

export async function apiFetch<T = any>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true } = options;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  let token = auth ? getStoredToken() : null;
  if (auth && !token) {
    token = await refreshToken();
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // One retry with a refreshed token on 401 (expired JWT, still signed in).
  if (res.status === 401 && auth) {
    const fresh = await refreshToken();
    if (fresh && fresh !== token) {
      headers.Authorization = `Bearer ${fresh}`;
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        credentials: "include",
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok || payload?.success === false) {
    if (res.status === 401) setStoredToken(null);
    const message =
      payload?.message ??
      (Array.isArray(payload?.errors) ? payload.errors.map((e: any) => e.message).join(", ") : null) ??
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return payload?.data as T;
}

export const api = {
  get: <T = any>(path: string, auth = true) => apiFetch<T>(path, { method: "GET", auth }),
  post: <T = any>(path: string, body?: unknown, auth = true) => apiFetch<T>(path, { method: "POST", body, auth }),
  patch: <T = any>(path: string, body?: unknown, auth = true) => apiFetch<T>(path, { method: "PATCH", body, auth }),
  delete: <T = any>(path: string, auth = true) => apiFetch<T>(path, { method: "DELETE", auth }),
};
