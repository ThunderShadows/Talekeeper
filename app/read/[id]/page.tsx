import { SampleLabel } from "../../art";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSavedStory, isStoryId } from "@/lib/saved";
import { getSeedStories, sampleCredit } from "@/lib/seed";
import { storageMode } from "@/lib/storage-mode";
import { shelfItem } from "@/lib/shelf";
import { KeepOnShelf } from "./keep";
import { Reader } from "./reader";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getSeedStories()).map(({ id }) => ({ id }));
}

async function findStory({ params }: Props) {
  const { id } = await params;
  if (isStoryId(id)) return storageMode() === "none" ? null : getSavedStory(id);
  return (await getSeedStories()).find((story) => story.id === id);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await findStory(props);
  return { title: story ? `${story.title} · TaleKeeper` : "TaleKeeper" };
}

export default async function ReadPage(props: Props) {
  const story = await findStory(props);
  if (!story) notFound();
  return (
    <main className="reading">
      <Link className="back" href="/">← <span lang="hi">सब कहानियाँ</span> · All stories</Link>
      <h1 lang={story.language}>{story.title}</h1>
      {story.sample && <SampleLabel credit={sampleCredit(story)} />}
      {!story.sample && <KeepOnShelf story={shelfItem(story)} />}
      <Reader pages={story.pages} language={story.language} quiz={story.quiz} />
    </main>
  );
}
