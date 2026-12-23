import { clearSession } from "./session";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Returns auth headers for API calls that require the backend JWT.
 */
export function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * fetch wrapper that attaches the backend JWT when present.
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    ...((init.headers as Record<string, string> | undefined) || {}),
    ...getAuthHeaders(),
  };

  // A string body is JSON in this API (every caller passes JSON.stringify(...)),
  // but fetch labels a string body `text/plain`, and express.json() skips
  // anything not labelled JSON — the handler then sees an empty req.body and
  // answers as if the caller had sent nothing. Six call sites (assessment
  // section submit, face-check, violation reports, template creation, the
  // assessment's coding submit) had forgotten the header, so this is done once
  // here rather than hoping every future caller remembers it.
  if (typeof init.body === "string" && !Object.keys(headers).some((k) => k.toLowerCase() === "content-type")) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  // Expired/invalid JWT: clear the stale token and send the user to login.
  // Guards: never loop on auth endpoints themselves, and only redirect when
  // we actually had a token (a missing token means we're already logged out —
  // ProtectedRoute handles that case).
  if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/auth/")) {
    if (localStorage.getItem("token")) {
      clearSession();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
    }
  }

  return res;
}

/**
 * apiFetch + JSON parsing + error surfacing. Throws Error with the
 * server's message on non-OK responses.
 */
export async function apiJson<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string; message?: string }).error ||
      (err as { message?: string }).message || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  message: string;
  token?: string;
  user?: {
    _id: string;
    name: string;
    email: string;
    role?: "admin" | "user";
  };
}

// Hosted free instances may be asleep when a visitor opens the static site.
// A safe, credential-free GET starts the server while the user fills the form.
let readyUntil = 0;
let warming: Promise<void> | undefined;
const AUTH_READY_MS = 60_000;

async function timedFetch(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function warmAuthServer(): Promise<void> {
  if (Date.now() < readyUntil) return Promise.resolve();
  if (warming) return warming;
  warming = (async () => {
    const deadline = Date.now() + 75_000;
    // Retry only the read-only readiness check, never a signup POST.
    while (Date.now() < deadline) {
      try {
        const response = await timedFetch(`${API_BASE_URL}/health`, { cache: "no-store" }, Math.min(25_000, deadline - Date.now()));
        const health = await response.json().catch(() => null);
        if (response.ok && health?.status === "ok" && health?.database === "connected") {
          readyUntil = Date.now() + AUTH_READY_MS;
          return;
        }
      } catch {
        // Render can return a network error or an HTML page while starting.
      }
      if (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
    throw new Error("The server is still starting or unavailable. Please try again in a moment.");
  })().finally(() => { warming = undefined; });
  return warming;
}

async function authenticate(path: "signup" | "login", data: SignupRequest | LoginRequest): Promise<AuthResponse> {
  await warmAuthServer();
  let response: Response;
  try {
    response = await timedFetch(`${API_BASE_URL}/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }, 60_000);
  } catch {
    readyUntil = 0;
    throw new Error(path === "signup"
      ? "Connection interrupted. If your account was created, sign in; otherwise try again."
      : "Could not reach the server. Please try signing in again.");
  }

  const result = await response.json().catch(() => null);
  if (response.status >= 500 || !result) readyUntil = 0;
  if (!response.ok || !result) {
    throw new Error(result?.message || result?.error ||
      (response.status === 429 ? "Too many attempts. Please wait before trying again." :
        "The server is temporarily unavailable. Please try again."));
  }
  if (!result.token || !result.user) {
    throw new Error(path === "signup"
      ? "Registration did not return a session. Please try signing in."
      : "Sign-in did not return a session. Please try again.");
  }
  return result as AuthResponse;
}

export const authAPI = {
  signup: (data: SignupRequest) => authenticate("signup", data),
  login: (data: LoginRequest) => authenticate("login", data),
};
