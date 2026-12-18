import { TOKEN_KEY, isDemo, request } from "./client";

export interface Position {
  x: number;
  y: number;
}

export type Layout = Record<string, Position>;

const PREFIX = "reading-tracker:layout:";
const LIMIT = 10000;

export function currentUserKey(): string {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return "anon";
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const sub = JSON.parse(json).sub;
    return sub ? String(sub) : "anon";
  } catch {
    return "demo";
  }
}

function sanitize(raw: unknown): Layout {
  const clean: Layout = {};
  if (!raw || typeof raw !== "object") return clean;
  Object.entries(raw as Record<string, Partial<Position>>).forEach(([id, p]) => {
    if (Number.isFinite(p?.x) && Number.isFinite(p?.y)) {
      clean[id] = { x: p.x as number, y: p.y as number };
    }
  });
  return clean;
}

function forServer(layout: Layout): Layout {
  const out: Layout = {};
  Object.entries(layout).forEach(([id, p]) => {
    const x = Math.max(-LIMIT, Math.min(LIMIT, Math.round(p.x)));
    const y = Math.max(-LIMIT, Math.min(LIMIT, Math.round(p.y)));
    if (x !== 0 || y !== 0) out[id] = { x, y };
  });
  return out;
}

export async function getLayout(userKey: string): Promise<Layout> {
  if (!localStorage.getItem(TOKEN_KEY)) return {};
  if (isDemo()) {
    try {
      const raw = localStorage.getItem(PREFIX + userKey);
      return raw ? sanitize(JSON.parse(raw)) : {};
    } catch {
      return {};
    }
  }
  const res = await request<{ positions: Layout }>("/users/me/layout");
  return sanitize(res.positions);
}

export async function saveLayout(userKey: string, layout: Layout): Promise<void> {
  if (!localStorage.getItem(TOKEN_KEY)) return;
  const positions = forServer(layout);
  if (isDemo()) {
    localStorage.setItem(PREFIX + userKey, JSON.stringify(positions));
    return;
  }
  await request<{ positions: Layout }>("/users/me/layout", { method: "PUT", body: { positions } });
}
