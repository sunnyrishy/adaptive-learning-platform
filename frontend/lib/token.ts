const TOKEN_KEY = "alp_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export interface TokenClaims {
  sub: string;
  role: "student" | "teacher";
}

/** Reads the user id and role out of the JWT payload. No signature check here,
 * the backend verifies every request, this is just for client-side routing/display. */
export function decodeToken(token: string): TokenClaims | null {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    if (!json.sub) return null;
    return { sub: json.sub, role: json.role ?? "student" };
  } catch {
    return null;
  }
}
