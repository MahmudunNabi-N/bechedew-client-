"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { api } from "@/lib/api";
import { refreshToken, setStoredToken, signOut as authSignOut, useSession } from "@/lib/auth-client";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  sessionUser: { id: string; email: string; name: string; image?: string | null } | null;
  loading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  sessionUser: null,
  loading: true,
  isAuthenticated: false,
  refresh: async () => undefined,
  logout: async () => undefined,
});

export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const token = await refreshToken();
      if (!token) {
        setUser(null);
        return;
      }
      const me = await api.get<AppUser>("/api/users/me");
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (session?.user) {
      void refresh();
    } else {
      setUser(null);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, session?.user?.id, refresh]);

  const logout = useCallback(async () => {
    setStoredToken(null);
    try {
      await authSignOut();
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  const sessionUser = session?.user
    ? { id: session.user.id, email: session.user.email, name: session.user.name, image: (session.user as any).image as string | undefined }
    : null;

  return (
    <AuthContext.Provider value={{ user, sessionUser, loading: isPending || loading, isAuthenticated: Boolean(session?.user), refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </QueryClientProvider>
  );
}
