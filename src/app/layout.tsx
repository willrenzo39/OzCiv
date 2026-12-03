import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // PHASES 5.2c, ruling 1: the site's address for the share tags, which need full addresses. Session
  // 6.3 sets OZCIV_SITE_URL; nothing else reads it.
  metadataBase: new URL(process.env.OZCIV_SITE_URL || "http://localhost:3000"),
  title: "OzCiv",
  description: "A hex-grid strategy map of Australia, built from public data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
