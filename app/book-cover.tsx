import type { ShelfItem } from "@/lib/shelf";

const samples = new Map([
  ["sher-aur-khargosh", { image: "lion", alt: "A lion meets a white rabbit by a forest well" }],
  ["neela-siyar", { image: "jackal", alt: "A blue jackal stands in the moonlight" }],
  ["bandar-aur-magarmachh", { image: "jamun", alt: "A monkey leans from a jamun tree to greet a crocodile" }],
  ["elephants-and-mice", { image: "elephant", alt: "An elephant touches a little mouse’s nose with its trunk" }],
  ["punyakoti", { image: "punyakoti", alt: "Punyakoti the cow gently touches noses with her calf" }],
]);
const family = { image: "family", alt: "A grandmother tells a child a story by lamplight" };

export function BookCover({ story }: { story: Pick<ShelfItem, "id" | "sample"> }) {
  const cover = (story.sample && samples.get(story.id)) || family;
  return (
    <img className="book-cover" src={`/covers/${cover.image}.webp`} alt={cover.alt}
      width={480} height={320} loading="lazy" />
  );
}
