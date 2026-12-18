import { TOKEN_KEY } from "./client";

export interface Position {
  x: number;
  y: number;
}

export type Layout = Record<string, Position>;

const PREFIX = "reading-tracker:layout:";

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

export async function getLayout(userKey: string): Promise<Layout> {
  try {
    const raw = localStorage.getItem(PREFIX + userKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<Position>>;
    const clean: Layout = {};
    Object.entries(parsed).forEach(([id, p]) => {
      if (Number.isFinite(p?.x) && Number.isFinite(p?.y)) {
        clean[id] = { x: p.x as number, y: p.y as number };
      }
    });
    return clean;
  } catch {
    return {};
  }
}

export async function saveLayout(userKey: string, layout: Layout): Promise<void> {
  localStorage.setItem(PREFIX + userKey, JSON.stringify(layout));
}
