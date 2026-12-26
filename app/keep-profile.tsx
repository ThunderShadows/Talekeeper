"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { phoneChild } from "@/lib/profiles";

/** On a phone that saves a child's profile, saves their reading when they come back to the shelf. Does nothing on any other phone. */
export function KeepProfile() {
  const path = usePathname();
  useEffect(() => {
    if (path !== "/" || !phoneChild()) return;
    import("@/lib/account").then(({ sync }) => sync()).catch((error) => console.error("Profile not saved:", (error as { code?: string })?.code)); // Tried again next time.
  }, [path]);
  return null;
}
