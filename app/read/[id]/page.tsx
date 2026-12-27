import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { findStory } from "@/lib/saved";
import { getSeedStories } from "@/lib/seed";
import { madeFor } from "@/lib/setup";
import { shelfItem } from "@/lib/shelf";
import { wishesFor } from "@/lib/storybook";
import { sampleTitle } from "@/lib/titles";
import { W, toldBy } from "@/lib/words";
import { LanguageButton } from "../../language-button";
import { Say } from "../../say";
import { SampleLabel } from "../../sample-label";
import { BookCover } from "../../book-cover";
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
  const { translationOf } = story as Partial<Translation>;
  if (translationOf) redirect(`/read/${translationOf}`);
  const made = story.sample ? null : madeFor((await wishesFor(story.id)) ?? {});
  return (
    <main className="reading">
      <div className="screen-top"><Link className="back" href="/#books">← <Say words={W.allStories} /></Link><LanguageButton /></div>
      <Languages
        book={{ id: story.id, title: story.title, language: story.language, pages: story.pages, quiz: story.quiz }}
        name={languageName(story.language)}
        choices={otherLanguages(story).map((code) => ({ code, name: languageName(code) }))}
        samples={(await getSeedStories()).map(shelfItem)}
        titles={sampleTitle(story)}
        labels={<>
          {story.sample && <SampleLabel />}
          {!story.sample && <p className="label"><Say words={toldBy(story.teller.name)} /></p>}
          {made && <p className="label"><Say words={W.madeFor} /><Say words={made} /></p>}
          {!story.sample && <KeepOnShelf story={shelfItem(story)} />}
        </>}
        picture={<figure>
          <BookCover story={story} />
          <figcaption><Say words={W.illustration} /></figcaption>
        </figure>}
      />
      <ShareStory story={shelfItem(story)} />
    </main>
  );
}
