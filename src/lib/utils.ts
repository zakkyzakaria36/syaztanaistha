import type { PhotoCredit } from "@/types/portfolio";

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
