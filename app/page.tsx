import Link from "next/link";
import { getSeedStories } from "@/lib/seed";

export const dynamic = "force-static";

export default async function Home() {
  const stories = await getSeedStories();
  return (
    <main>
      <h1>TaleKeeper</h1>
      <p>Family stories, told by voice and read every day.</p>
      <Link className="button" href="/record"><span lang="hi">कहानी सुनाइए</span><small>Tell a story</small></Link>
      {stories.map((story) => (
        <article key={story.id} lang={story.language}>
          <h2>{story.title}</h2>
          {story.sample && <p className="label" lang="en">Sample story generated with Sarvam</p>}
          <p>{story.pages[0].text}</p>
          <audio controls preload="none" src={story.pages[0].audio} />
        </article>
      ))}
    </main>
  );
}
