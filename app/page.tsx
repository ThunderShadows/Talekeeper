import { getSeedStories } from "@/lib/seed";
import { shelfItem } from "@/lib/shelf";
import { Stories } from "./stories";

export const dynamic = "force-static";

export default async function Home() {
  const stories = (await getSeedStories()).map(shelfItem);
  return (
    <main>
      <h1>TaleKeeper</h1>
      <p><span lang="hi">परिवार की कहानियाँ: सुनाइए और रोज़ पढ़िए।</span><small>Family stories, told by voice and read every day.</small></p>
      <Stories stories={stories} />
    </main>
  );
}
