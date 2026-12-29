import Link from "next/link";
import { getSeedStories } from "@/lib/seed";
import { shelfItem } from "@/lib/shelf";
import { W } from "@/lib/words";
import { Say } from "./say";
import { Stories } from "./stories";

export const dynamic = "force-static";

export default async function Home() {
  const stories = (await getSeedStories()).map(story => ({ ...shelfItem(story), pageCount: story.pages.length }));
  return (
    <main className="shelf">
      <Stories stories={stories} />
      <p className="label"><Link className="back" href="/privacy"><Say words={W.privacy} /></Link></p>
    </main>
  );
}
