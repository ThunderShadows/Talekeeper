import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./polish.css";
import { previewImage } from "./book-cover";
import { scriptFonts } from "./fonts";
import { KeepProfile } from "./keep-profile";
import { PageLanguage } from "./language-button";
import { MovementMode } from "./movement";
import { Shell } from "./shell";

const title = "TaleKeeper";
const description = "Family stories, told by voice and read every day.";

export const metadata: Metadata = {
  title,
  description,
  // What WhatsApp shows for a link. Next.js fills in the site's address on Vercel.
  openGraph: { type: "website", siteName: title, title, description, images: [previewImage()] },
  appleWebApp: { capable: true, title: "TaleKeeper", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b5d4e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={scriptFonts}>
      <body><Shell />{children}<KeepProfile /><PageLanguage /><MovementMode /></body>
    </html>
  );
}
