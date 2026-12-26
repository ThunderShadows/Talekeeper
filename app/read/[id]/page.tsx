import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findStory } from "@/lib/saved";
import { getSeedStories } from "@/lib/seed";
import { shelfItem } from "@/lib/shelf";
import { SampleLabel } from "../../sample-label";
import { BookCover } from "../../book-cover";
import { ShareStory } from "../../share-story";
import { KeepOnShelf } from "./keep";
import { Reader } from "./reader";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getSeedStories()).map(({ id }) => ({ id }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await findStory((await props.params).id);
  return { title: story ? `${story.title} · TaleKeeper` : "TaleKeeper" };
}

export default async function ReadPage(props: Props) {
  const story = await findStory((await props.params).id);
  if (!story) notFound();
  return (
    <main className="reading">
      <Link className="back" href="/">← <span lang="hi">सब कहानियाँ</span> · All stories</Link>
      <BookCover story={story} />
      <h1 lang={story.language}>{story.title}</h1>
      {story.sample && <SampleLabel full />}
      {!story.sample && <p className="label"><span lang="hi">{story.teller.name} की कहानी</span> · Told by {story.teller.name}</p>}
      {!story.sample && <KeepOnShelf story={shelfItem(story)} />}
      <Reader pages={story.pages} language={story.language} quiz={story.quiz} />
      <ShareStory story={shelfItem(story)} />
    </main>
  );
}
