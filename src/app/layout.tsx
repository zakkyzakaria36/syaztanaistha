import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { defaultDescription, defaultTitle, siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: defaultTitle, template: `%s | SYAZTA` },
  description: defaultDescription,
  applicationName: "SYAZTA Model Portfolio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "SYAZTA — Model Portfolio",
    title: defaultTitle,
    description: defaultDescription,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "SYAZTA — Model Portfolio" }],
  },
  twitter: { card: "summary_large_image", title: defaultTitle, description: defaultDescription, images: ["/og-image.jpg"] },
  icons: { icon: "/icons/favicon.svg", shortcut: "/icons/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#0A0A0A", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
