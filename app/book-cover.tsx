import type { ShelfItem } from "@/lib/shelf";

const samples = new Map([
  ["sher-aur-khargosh", { image: "lion", alt: "A lion meets a white rabbit by a forest well" }],
  ["neela-siyar", { image: "jackal", alt: "A blue jackal stands in the moonlight" }],
  ["bandar-aur-magarmachh", { image: "jamun", alt: "A monkey leans from a jamun tree to greet a crocodile" }],
  ["elephants-and-mice", { image: "elephant", alt: "An elephant touches a little mouse’s nose with its trunk" }],
  ["mithu-ki-rangoli", { image: "mithu-ki-rangoli", alt: "A boy draws the last petal of a rangoli beside his grandmother" }],
  ["the-travelling-moustache", { image: "the-travelling-moustache", alt: "Tara, her mother and her grandfather laugh with white lassi moustaches" }],
  ["the-tailors-thread", { image: "the-tailors-thread", alt: "A tiny green bird tugs a thread from a veranda mat" }],
  ["ajjiya-bus", { image: "ajjiya-bus", alt: "A girl steers a pretend bus of four chairs with a steel plate" }],
  ["laal-chhatri", { image: "laal-chhatri", alt: "Meera shares her red umbrella in the rain" }],
  ["paani-ki-baari", { image: "paani-ki-baari", alt: "A boy sets his paper boat sailing in a field channel" }],
  ["paatti-vadai-kaagam", { image: "paatti-vadai-kaagam", alt: "A crow flies off with a vada as a surprised grandmother fries more" }],
  ["tuntuni-aar-raja", { image: "tuntuni-aar-raja", alt: "A tiny green bird sings on a shiny coin beside a surprised king" }],
  ["chal-re-bhoplya", { image: "chal-re-bhoplya", alt: "A grandmother peeps out of a huge pumpkin beside a fox, a bear and a tiger" }],
  ["matladu-tabelu", { image: "matladu-tabelu", alt: "A little tortoise chats happily with two white geese" }],
  ["punyakoti", { image: "punyakoti", alt: "Punyakoti the cow gently touches noses with her calf" }],
]);
const family = { image: "family", alt: "A grandmother tells a child a story by lamplight" };

const coverFor = (story: Pick<ShelfItem, "id" | "sample">) => (story.sample && samples.get(story.id)) || family;

/** The cover for link previews. It's a JPEG because not every app that shows previews reads WebP. */
export function previewImage(story?: Pick<ShelfItem, "id" | "sample">) {
  const { image, alt } = story ? coverFor(story) : family;
  return { url: `/covers/${image}.jpg`, width: 480, height: 320, alt };
}

export function BookCover({ story }: { story: Pick<ShelfItem, "id" | "sample"> }) {
  const cover = coverFor(story);
  return (
    <img className="book-cover" src={`/covers/${cover.image}.webp`} alt={cover.alt}
      width={480} height={320} loading="lazy" />
  );
}
