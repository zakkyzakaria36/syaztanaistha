import type { FocalPoint, PhotoCredit } from "@/types/portfolio";

export function normalizeCredit(value: unknown): PhotoCredit {
  if (!value || typeof value !== "object") return {};
  const raw = value as Record<string, unknown>;
  const allowed = ["photographer", "photographer_url", "mua", "mua_url", "stylist", "stylist_url"] as const;
  const result: PhotoCredit = {};
  for (const key of allowed) {
    const candidate = raw[key];
    if (typeof candidate === "string" && candidate.trim()) result[key] = candidate.trim();
  }
  return result;
}

export function normalizeFocalPoint(value: unknown): FocalPoint {
  if (!value || typeof value !== "object") return { x: 50, y: 35 }; // default focus on face/upper area
  const raw = value as Record<string, unknown>;
  const x = typeof raw.x === "number" && !isNaN(raw.x) ? Math.min(100, Math.max(0, raw.x)) : 50;
  const y = typeof raw.y === "number" && !isNaN(raw.y) ? Math.min(100, Math.max(0, raw.y)) : 35;
  return { x, y };
}

export function safeExternalUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "photo";
}
