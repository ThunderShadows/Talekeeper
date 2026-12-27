import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { findStory } from "@/lib/saved";
import { getSeedStories } from "@/lib/seed";
import { madeFor } from "@/lib/setup";
import { shelfItem } from "@/lib/shelf";
import { wishesFor } from "@/lib/storybook";
import { SampleLabel } from "../../sample-label";
import { BookCover, previewImage } from "../../book-cover";
import { ShareStory } from "../../share-story";
import { otherLanguages, type Translation } from "@/lib/translate";
import { KeepOnShelf } from "./keep";
import { Languages } from "./languages";
import "./reading.css";

/** A language's name in that language. */
const languageName = (code: string) => {
  const short = code === "od-IN" ? "or" : code.slice(0, 2);
  return new Intl.DisplayNames([short], { type: "language" }).of(short) ?? short;
};

/** The first words of a story, cut at a space so no letter is split. */
const opening = (text: string) => text.length <= 140 ? text : `${text.slice(0, text.lastIndexOf(" ", 139))}…`;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getSeedStories()).map(({ id }) => ({ id }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const story = await findStory((await props.params).id);
  if (!story) return { title: "TaleKeeper" };
  // A sample shows its opening words. A family's own words stay out of the preview, because chats show it to everyone in them.
  const description = story.sample ? opening(story.pages[0]?.text ?? "")
    : story.language === "hi-IN" ? `${story.teller.name} की कहानी` : `Told by ${story.teller.name}`;
  return {
    title: `${story.title} · TaleKeeper`,
    description,
    openGraph: { type: "article", siteName: "TaleKeeper", title: story.title, description, images: [previewImage(story)] },
  };
}

export default async function ReadPage(props: Props) {
  const story = await findStory((await props.params).id);
  if (!story) notFound();
  const { translationOf } = story as Partial<Translation>;
  if (translationOf) redirect(`/read/${translationOf}`);
  const made = story.sample ? null : madeFor((await wishesFor(story.id)) ?? {});
  return (
    <main className="reading">
      <Link className="back" href="/#books">← <span lang="hi">सब कहानियाँ</span> · All stories</Link>
      <h1 lang={story.language}>{story.title}</h1>
      {story.sample && <SampleLabel />}
      {!story.sample && <p className="label"><span lang="hi">{story.teller.name} की कहानी</span> · Told by {story.teller.name}</p>}
      {made && <p className="label"><span lang="hi">पसंद के हिसाब से: {made.hi}</span><small>Made for: {made.en}</small></p>}
      {!story.sample && <KeepOnShelf story={shelfItem(story)} />}
      <div className="spread">
        <figure>
          <BookCover story={story} />
          <figcaption lang="en">Illustration: OpenAI image generator</figcaption>
        </figure>
        <Languages book={{ id: story.id, title: story.title, language: story.language, pages: story.pages, quiz: story.quiz }} name={languageName(story.language)} choices={otherLanguages(story).map((code) => ({ code, name: languageName(code) }))} samples={(await getSeedStories()).map(shelfItem)} />
      </div>
      <ShareStory story={shelfItem(story)} />
    </main>
  );
}
