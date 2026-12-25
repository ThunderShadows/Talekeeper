import type { ShelfItem } from "@/lib/shelf";

export const kiteId = "dadaji-ki-patang";
const covers: Record<string, { image: string; translation: string; alt: string }> = {
  [kiteId]: { image: "kite", translation: "दादाजी की पतंग", alt: "Dadaji and Meera flying a red kite over Jaipur" },
  "sher-aur-khargosh": { image: "lion", translation: "The Lion and the Rabbit", alt: "A rabbit meets a lion in the forest" },
  "neela-siyar": { image: "jackal", translation: "The Blue Jackal", alt: "A blue jackal in the moonlight" },
  "bandar-aur-magarmachh": { image: "jamun", translation: "The Jamun Tree", alt: "A monkey and a crocodile by the river" },
};

export function artwork(id: string, page = 0) {
  const cover = covers[id];
  if (id === kiteId && page > 0 && page < 3) {
    return { image: "kite-" + (page + 1), alt: page === 1 ? "Dadaji shows Meera how to loosen the string" : "Meera flies the kite by herself" };
  }
  return cover ?? { image: "family", alt: "" };
}

export function Titles({ story, hindi }: { story: ShelfItem; hindi: boolean }) {
  const other = covers[story.id]?.translation;
  const swap = other && (hindi ? story.language === "en-IN" : story.language === "hi-IN");
  const original = <span lang={story.language}>{story.title}</span>;
  const translation = other && <span lang={story.language === "en-IN" ? "hi" : "en"}>{other}</span>;
  return <>{swap ? translation : original}{other && <small>{swap ? original : translation}</small>}</>;
}

export function SampleLabel({ id }: { id: string }) {
  return <span className="label">{id === kiteId ? "Sample story narrated with OpenAI Sound" : "Sample story generated with Sarvam"}</span>;
}

const paths = {
  home: "M3 10 12 2.7l9 7.3v9a2 2 0 0 1-2 2h-4.5v-7h-5v7H5a2 2 0 0 1-2-2Z",
  library: "M3 4v16M7 4v16M11 7v13M15 4l6 15M16 8l3-1M3 16h4",
  trophy: "M7 3h10v6a5 5 0 0 1-10 0ZM7 5H2q0 7 6 7m9-7h5q0 7-6 7m-4 2v4m-4 3h8l-1-3H9Z",
  mic: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6",
  book: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15",
  listen: "M3 16v-4a9 9 0 1 1 18 0v4M3 14q0-2 2-2h2v9H5q-2 0-2-2Zm18 0q0-2-2-2h-2v9h2q2 0 2-2Z",
  star: "m12 2 3.1 6.3 7 1-5 5 1.2 7-6.3-3.4-6.3 3.4 1.2-7-5-5 7-1Z",
  save: "M5 5q0-2 2-2h10q2 0 2 2v16l-7-4.5L5 21Z",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  fire: "M12 2c3 3 4 6 3 9 2-1 3-3 3-4 7 9 1 15-6 15S1 15 6 9q0 3 2 3C7 7 12 6 12 2Z",
  sun: "M2 17h20M6 17a6 6 0 0 1 12 0M12 3v4M2 8l3 3m17-3-3 3M6 4l1 2m11-2-1 2M5 21h14",
  check: "m4 12 5 5L20 6",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export function Brand() {
  return <a href="/" className="brand">
    <svg width="53" height="48" viewBox="0 0 60 52" aria-hidden="true">
      <path fill="#e89b28" d="M30 0q2 9 10 11-8 2-10 11-2-9-10-11 8-2 10-11M14 6l1.7 4L20 12l-4.3 1.5L14 18l-1.5-4.5L8 12l4.5-2ZM46 2l1.5 4L52 8l-4.5 1.5L46 14l-1.5-4.5L40 8l4.5-2Z"/>
      {[1,-1].map(sign => <g key={sign} transform={sign===1 ? "" : "translate(60 0) scale(-1 1)"}>
        <path fill="#522965" d="M1 23Q20 26 30 49 16 41 1 43Z"/>
        <path fill="#884985" stroke="#fff9ee" strokeWidth="2" d="M6 16Q30 20 30 47 20 35 6 35Z"/>
        <path fill="#d66b3c" d="M17 17q12 4 12 20Z"/>
      </g>)}
    </svg>
    TaleKeeper
  </a>;
}
