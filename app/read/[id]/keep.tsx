"use client";

import { useEffect } from "react";
import { addToShelf, type ShelfItem } from "@/lib/shelf";

/** Puts a family story on this phone's shelf when it is opened, for example from a shared link. */
export function KeepOnShelf({ story }: { story: ShelfItem }) {
  useEffect(() => addToShelf(story), [story]);
  return null;
}
