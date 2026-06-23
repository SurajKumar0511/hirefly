import type {
  AuthUser,
  MasterProfile,
  ParsedProfile,
  ProfileUpdate,
  TailorResult,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "hirefly_token";

// ---------- token storage ----------
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = typeof body.detail === "string" ? body.detail : detail;
    } catch {
      /* ignore */
    }
    throw new ApiError(res.status, detail);
  }
  return (await res.json()) as T;
}

// ---------- auth ----------
export async function register(email: string, password: string, username: string) {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, username }),
  });
  const { access_token } = await handle<{ access_token: string }>(res);
  setToken(access_token);
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const { access_token } = await handle<{ access_token: string }>(res);
  setToken(access_token);
}

export async function fetchMe(): Promise<AuthUser> {
  return handle<AuthUser>(await fetch(`${API_URL}/api/auth/me`, { headers: authHeaders() }));
}

// ---------- profile ----------
export async function getMyProfile(): Promise<MasterProfile> {
  return handle<MasterProfile>(
    await fetch(`${API_URL}/api/profile/me`, { headers: authHeaders() })
  );
}

export async function updateMyProfile(profile: ProfileUpdate): Promise<MasterProfile> {
  return handle<MasterProfile>(
    await fetch(`${API_URL}/api/profile/me`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(profile),
    })
  );
}

// ---------- ingestion ----------
export async function parseResume(file: File): Promise<ParsedProfile> {
  const form = new FormData();
  form.append("file", file);
  return handle<ParsedProfile>(
    await fetch(`${API_URL}/api/resume/parse`, {
      method: "POST",
      headers: authHeaders(),
      body: form,
    })
  );
}

export async function importLinkedIn(file: File): Promise<ParsedProfile> {
  const form = new FormData();
  form.append("file", file);
  return handle<ParsedProfile>(
    await fetch(`${API_URL}/api/linkedin/import`, {
      method: "POST",
      headers: authHeaders(),
      body: form,
    })
  );
}

// ---------- resume tailoring ----------
export async function tailorResume(jobDescription: string): Promise<TailorResult> {
  try {
    const res = await fetch(`${API_URL}/api/resume/tailor`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ job_description: jobDescription }),
    });
    if (!res.ok) throw new ApiError(res.status, "tailor failed");
    return (await res.json()) as TailorResult;
  } catch {
    return localTailor(jobDescription);
  }
}

function localTailor(jd: string): TailorResult {
  const skills = [
    "typescript", "react", "next.js", "python", "fastapi",
    "postgresql", "aws", "llm", "three.js",
  ];
  const text = jd.toLowerCase();
  const matched = skills.filter((s) => text.includes(s));
  const missing = skills.filter((s) => !text.includes(s)).slice(0, 4);
  return {
    matchScore: Math.min(96, 45 + matched.length * 7),
    matchedKeywords: matched,
    missingKeywords: missing,
    summary:
      "Demo mode — sign in and connect the backend for real Claude-tailored output against your profile.",
    bullets: [
      "Led cross-functional delivery of revenue-driving product features.",
      "Built and scaled full-stack systems with measurable performance wins.",
      "Shipped LLM-powered features end to end, from prototype to production.",
    ],
  };
}

export { ApiError };
