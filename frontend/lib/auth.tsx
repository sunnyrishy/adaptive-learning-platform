"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "./api";
import { clearToken, decodeToken, getToken, setToken } from "./token";

interface AuthState {
  userId: string | null;
  role: "student" | "teacher" | null;
  isReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role: "student" | "teacher") => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

interface TokenResponse {
  access_token: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<"student" | "teacher" | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // reading localStorage must happen after mount (SSR has no localStorage), and the
    // extra render this causes is required so the first client render matches the
    // server's logged-out markup, avoiding a hydration mismatch
    /* eslint-disable react-hooks/set-state-in-effect */
    const existing = getToken();
    if (existing) {
      const claims = decodeToken(existing);
      if (claims) {
        setUserId(claims.sub);
        setRole(claims.role);
      }
    }
    setIsReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function applyToken(token: string) {
    setToken(token);
    const claims = decodeToken(token);
    setUserId(claims?.sub ?? null);
    setRole(claims?.role ?? null);
  }

  async function login(email: string, password: string) {
    const res = await api.post<TokenResponse>("/auth/login", { email, password });
    applyToken(res.access_token);
  }

  async function register(email: string, password: string, role: "student" | "teacher") {
    const res = await api.post<TokenResponse>("/auth/register", { email, password, role });
    applyToken(res.access_token);
  }

  function logout() {
    clearToken();
    setUserId(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ userId, role, isReady, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export { ApiError };
