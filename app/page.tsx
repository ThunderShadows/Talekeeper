import { getSeedStories, sampleCredit } from "@/lib/seed";
import { shelfItem } from "@/lib/shelf";
import { Stories } from "./stories";

export const dynamic = "force-static";

export default async function Home() {
  const stories = (await getSeedStories()).map(story => ({
    ...shelfItem(story), credit: sampleCredit(story), pageCount: story.pages.length, hasQuiz: story.quiz.length > 0,
  }));
  // Lead with the reviewed Hindi sample on a fresh device. Family stories take priority in Stories.
  const first = stories.findIndex(story => story.id === "sher-aur-khargosh");
  if (first > 0) stories.unshift(...stories.splice(first, 1));
  return <Stories stories={stories} />;
}
