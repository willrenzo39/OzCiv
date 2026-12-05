import type { Metadata } from "next";
import { siteUrl } from "../lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // PHASES 5.2c, ruling 1: the site's address for the share tags, which need full addresses; from
  // one place since 6.1c, ruling 4.
  metadataBase: new URL(siteUrl()),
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
