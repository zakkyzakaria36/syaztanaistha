import { DevicePreviewStudio } from "@/components/admin/DevicePreviewStudio";
import { requirePortfolioAdmin } from "@/lib/admin";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Responsive Device Preview — SYAZTA Studio",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage() {
  await requirePortfolioAdmin();
  return <DevicePreviewStudio />;
}
