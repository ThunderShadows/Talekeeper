"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { interest } from "@/lib/genres";
import { indianDate, loadPick, loadReading, nextStory, parsePick, parseReading } from "@/lib/reading";
import { loadSetup, parseSetup } from "@/lib/setup";
import { loadShelf, parseShelf, type ShelfItem } from "@/lib/shelf";
import { W } from "@/lib/words";
import { from } from "../../shell";
import { useLanguage } from "../../use-language";
import { PickTomorrow } from "./pick-tomorrow";
import styles from "./quiz.module.css";

/** What a child can do once a story is finished. There is always one clear way on. `children` are the quieter choices. `unlocked` means this story check earned the star picker. */
export function NextSteps({ id, samples, unlocked = false, children }: { id: string; samples: ShelfItem[]; unlocked?: boolean; children: ReactNode }) {
  const { t } = useLanguage();
  // Drawn again after a pick, because the book kept for tomorrow shouldn't also be the next one.
  // The shelf as it was left, with only Family or Bookmarks if that was chosen.
  const shelf = `/${from()?.match(/#(family|saved)$/)?.[0] ?? "#books"}`;
  const [, picked] = useState(0);
  const days = parseReading(loadReading());
  const { stories: liked } = parseSetup(loadSetup());
  const others = [...parseShelf(loadShelf()), ...samples].filter((story) => story.id !== id);
  const next = nextStory(others, days, indianDate(), parsePick(loadPick()), (story) => interest(story, liked, days));
  return (
    <>
      {next && <Link className="button" href={`/read/${next.id}`}>{t(W.nextStory)}</Link>}
      <Link className={next ? "button quiet" : "button"} href={shelf}>{t(W.backToShelf)}</Link>
      <PickTomorrow id={id} samples={samples} opening={unlocked} onPick={() => picked((count) => count + 1)} />
      <Link className="button quiet" href="/#progress">{t(W.seeProgress)}</Link>
      <div className={styles.again}>{children}</div>
    </>
  );
}
