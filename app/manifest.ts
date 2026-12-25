import type { MetadataRoute } from "next";

/** Lets phones add TaleKeeper to the home screen and open it without the browser's bars. */
export default function manifest(): MetadataRoute.Manifest {
  const icon = (size: number, purpose: "any" | "maskable") => ({ src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return {
    id: "/",
    name: "TaleKeeper",
    short_name: "TaleKeeper",
    description: "Family stories, told by voice and read every day.",
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf0",
    theme_color: "#fffaf0",
    icons: [icon(192, "any"), icon(512, "any"), icon(192, "maskable"), icon(512, "maskable")],
  };
}
