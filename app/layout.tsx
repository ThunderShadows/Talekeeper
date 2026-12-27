import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { KeepProfile } from "./keep-profile";
import { PageLanguage } from "./language-button";
import { Shell } from "./shell";

export const metadata: Metadata = {
  title: "TaleKeeper",
  description: "Family stories, told by voice and read every day.",
  appleWebApp: { capable: true, title: "TaleKeeper", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b5d4e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><Shell />{children}<KeepProfile /><PageLanguage /></body>
    </html>
  );
}
