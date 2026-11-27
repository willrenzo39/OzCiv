import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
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
