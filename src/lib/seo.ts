import { siteContent } from "@/content";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const defaultTitle = `${siteContent.name} (${siteContent.stageName}) — Model Portfolio`;
export const defaultDescription = `${siteContent.name} (${siteContent.stageName}), freelance model profesional untuk fashion, beauty, portrait, dan editorial. Berbasis di Jawa Tengah, siap bekerja sama untuk brand campaign dan pemotretan.`;
