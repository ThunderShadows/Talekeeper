import { getSeedStories } from "@/lib/seed";
import { shelfItem } from "@/lib/shelf";
import { Stories } from "./stories";
import { kiteId } from "./art";

export const dynamic = "force-static";

export default async function Home() {
  const stories = (await getSeedStories()).map(story => ({
    ...shelfItem(story), pageCount: story.pages.length, hasQuiz: story.quiz.length > 0,
  }));
  stories.sort((a, b) => Number(b.id === kiteId) - Number(a.id === kiteId));
  return <Stories stories={stories} />;
}
