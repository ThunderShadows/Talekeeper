import { getSeedStories } from "@/lib/seed";
import { Stories } from "./stories";

export const dynamic = "force-static";

export default async function Home() {
  const stories = (await getSeedStories()).map(({ id, title, language, sample }) => ({ id, title, language, sample }));
  return (
    <main>
      <h1>TaleKeeper</h1>
      <p>Family stories, told by voice and read every day.</p>
      <Stories stories={stories} />
    </main>
  );
}
