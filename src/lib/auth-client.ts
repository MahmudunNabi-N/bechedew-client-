import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { AUTH_URL, API_URL } from "./utils";

export const authClient = createAuthClient({
  baseURL: AUTH_URL,
  basePath: "/api/auth",
  plugins: [jwtClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

const TOKEN_KEY = "bechedaw_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

/** Fetch a fresh JWT from Better Auth (cookie-authenticated) and cache it. */
export async function refreshToken(): Promise<string | null> {
  try {
    const res = await fetch(`${API_URL}/api/auth/token`, { credentials: "include" });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    const token = data?.token as string | undefined;
    if (token) setStoredToken(token);
    return token ?? null;
  } catch {
    return null;
  }
}
