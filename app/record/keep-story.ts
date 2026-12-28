import { useEffect, useRef } from "react";

/** Asks before a tap, the phone's Back button or closing the page loses a story that isn't saved yet. */
export function useKeepStory(unsaved: boolean, question: string) {
  // Kept apart, so changing language never takes the guard down and puts it back.
  const ask = useRef(question);
  useEffect(() => { ask.current = question; }, [question]);
  useEffect(() => {
    if (!unsaved) return;
    let leaving = false;
    const close = (event: BeforeUnloadEvent) => { if (!leaving) event.preventDefault(); };
    // Runs before the link itself, so saying no stops it.
    const tap = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || (link as HTMLAnchorElement).target === "_blank") return;
      if (confirm(ask.current)) { leaving = true; return; }
      event.preventDefault();
      event.stopPropagation();
    };
    // Back would leave at once, so it first lands on a copy of this page.
    const stay = () => history.pushState({ ...history.state, unsaved: true }, "");
    const back = () => {
      if (leaving || history.state?.unsaved) return;
      if (confirm(ask.current)) { leaving = true; history.back(); } else stay();
    };
    stay();
    addEventListener("beforeunload", close);
    addEventListener("popstate", back);
    document.addEventListener("click", tap, true);
    return () => {
      removeEventListener("beforeunload", close);
      removeEventListener("popstate", back);
      document.removeEventListener("click", tap, true);
      if (history.state?.unsaved) history.back(); // Saved now, so the copy isn't needed.
    };
  }, [unsaved]);
}
