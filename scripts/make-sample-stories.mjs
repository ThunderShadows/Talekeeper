// Writes grandparent-style sample stories with sarvam-105b into seed/stories/.
// Saved stories are never made again, and nothing is retried.
//   node scripts/make-sample-stories.mjs --plan                    lists the stories, spends nothing
//   node --env-file=.env scripts/make-sample-stories.mjs           writes every missing story
//   node --env-file=.env scripts/make-sample-stories.mjs <id> ...  writes only these
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";

const dir = "seed/stories";

// Every tale is a traditional folk tale or in the public domain.
const tales = [
  {
    id: "bandar-aur-magarmachh", language: "hi-IN", teller: "Grandfather", tale: "The Monkey and the Crocodile (Panchatantra)",
    outline: "A monkey in a fruit tree by the river shares sweet jamun fruit with a crocodile, and they become friends. The crocodile's wife wants the monkey's heart, so the crocodile offers him a ride. Halfway across, the crocodile tells him why. The monkey stays calm and says he left his heart in the tree, so they must go back. Safe on his branch, he says a friend should never be tricked. The crocodile is sorry. Nobody is hurt.",
  },
  {
    id: "neela-siyar", language: "hi-IN", teller: "Grandmother", tale: "The Blue Jackal (Panchatantra)",
    outline: "A hungry jackal running from dogs falls into a dyer's tub and comes out blue. The forest animals have never seen such a creature, and he lets them believe he is their king. One night other jackals howl, he cannot help howling too, and everyone sees who he is. The animals laugh and are cross with him, he says sorry, and he learns to be himself. Nobody is hurt.",
  },
  {
    id: "paatti-vadai-kaagam", language: "ta-IN", teller: "Grandmother", tale: "The Grandmother, the Vada and the Crow (Tamil folk tale)",
    outline: "A grandmother fries vadas under a tree. A crow takes one and sits on a branch. A fox praises the crow's voice and asks for a song, hoping the vada will fall. The clever crow holds the vada under its foot first, and then sings. The fox goes away with nothing. The crow learned not to be fooled by sweet words, and helps the grandmother gather firewood to make up for the vada it took.",
  },
  {
    id: "punyakoti", language: "kn-IN", teller: "Grandmother", tale: "Punyakoti, the Honest Cow (Karnataka folk song)",
    outline: "Punyakoti the cow meets a hungry tiger on the way home. She asks to go and feed her calf one last time, and promises to come back. She feeds her calf, asks the other cows to care for him, and keeps her promise. The tiger is so moved by her honesty that he lets her go home and never troubles the herd again. In this telling the tiger does not die, and nobody is hurt.",
  },
  {
    id: "matladu-tabelu", language: "te-IN", teller: "Grandfather", tale: "The Talkative Tortoise (Panchatantra)",
    outline: "A tortoise who loves to talk lives in a pond that is drying up. Two geese offer to carry him to a big lake: they hold the ends of a stick and he bites the middle, and he must not speak. Children below shout and point, he opens his mouth to answer, and he falls. He lands safely in a soft haystack with only a bump. The geese help him the rest of the way, and he learns when to stay quiet.",
  },
  {
    id: "tuntuni-aar-raja", language: "bn-IN", teller: "Grandmother", tale: "Tuntuni and the King (Bengali folk tale, retold by Upendrakishore Ray Chowdhury in 1910)",
    outline: "Tuntuni, a tiny tailorbird, finds a coin that fell while the king's money was drying in the sun, and sings that she has the same treasure as the king. The king is annoyed and takes the coin. She sings that the king is so poor that he took her coin. He gives it back, and she sings that the king was scared of her. At last the king laughs at himself and lets the little bird sing. Nobody is hurt or caught.",
  },
  {
    id: "chal-re-bhoplya", language: "mr-IN", teller: "Grandmother", tale: "The Old Woman in the Pumpkin (Marathi folk tale)",
    outline: "An old woman walks through the forest to visit her daughter. A fox, a tiger and a bear each want to eat her. She tells them she is too thin now, and to wait until she comes back plump. After happy days of good food, her daughter seats her in a big hollow pumpkin. She rolls home, calling 'चल रे भोपळ्या टुणूक टुणूक' each time an animal stops the pumpkin. She gets home safely, and the animals are left puzzled.",
  },
  {
    id: "elephants-and-mice", language: "en-IN", teller: "Grandfather", tale: "The Elephants and the Mice (Panchatantra)",
    outline: "A herd of elephants walks through a ruined town to reach a lake, and the mice who live there are frightened. The mouse chief politely asks the elephant king to use another path, and promises to help one day. The elephants smile, but agree. Later the elephants are caught in hunters' nets, and the mice come and chew through the ropes. They stay friends. Nobody is hurt.",
  },
];

const LANGUAGES = {
  "hi-IN": ["Hindi", /\p{Script=Devanagari}/gu],
  "mr-IN": ["Marathi", /\p{Script=Devanagari}/gu],
  "bn-IN": ["Bengali", /\p{Script=Bengali}/gu],
  "kn-IN": ["Kannada", /\p{Script=Kannada}/gu],
  "ta-IN": ["Tamil", /\p{Script=Tamil}/gu],
  "te-IN": ["Telugu", /\p{Script=Telugu}/gu],
  "en-IN": ["English", /\p{Script=Latin}/gu],
};

const args = process.argv.slice(2);
const plan = args.includes("--plan");
const ids = args.filter((arg) => arg !== "--plan");
const unknown = ids.filter((id) => !tales.some((tale) => tale.id === id));
if (unknown.length) throw new Error(`Unknown story: ${unknown.join(", ")}`);

const chosen = tales.filter((tale) => !ids.length || ids.includes(tale.id));
const missing = chosen.filter((tale) => !existsSync(`${dir}/${tale.id}.json`));
for (const tale of chosen) console.log(`${missing.includes(tale) ? "to make" : "saved  "} ${tale.language} ${tale.id}: ${tale.tale}`);

const prompt = (language, teller) => `You are a loving Indian ${teller.toLowerCase()} telling a story aloud to your grandchildren, aged 5 to 8, at bedtime.

Speak in everyday ${language}, in its own script, the way people really talk at home.
- Follow the outline: the same characters, events, order and ending. The outline is in English, so tell it naturally instead of translating it word for word.
- Tell it in 130 to 180 words, in 4 to 6 short paragraphs. Open warmly, and end with the lesson in one simple sentence.
- Keep it gentle, with nothing frightening or violent.
- It will be read aloud, so use only words to be spoken: no headings, stage directions, emojis or brackets. Write numbers as words.
- Do not give your name or say anything about your real family.

Reply with JSON only, in exactly this layout:
{"title": "<short title in ${language}>", "paragraphs": ["<paragraph>", "<paragraph>"]}`;

async function make({ id, language, teller, tale, outline }) {
  const [name, script] = LANGUAGES[language];
  const response = await fetch("https://api.sarvam.ai/v2/chat/completions", {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sarvam-105b",
      reasoning_effort: "low",
      max_tokens: 9000,
      messages: [{ role: "system", content: prompt(name, teller) }, { role: "user", content: `Tale: ${tale}\nOutline: ${outline}` }],
    }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`Sarvam returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const { usage, choices } = await response.json();
  const credits = ((usage?.prompt_tokens ?? 0) * 10 + (usage?.completion_tokens ?? 0) * 25) / 1e6;
  try {
    const reply = choices[0].message.content;
    if (choices[0].finish_reason !== "stop") throw new Error(`stopped early (${choices[0].finish_reason})`);
    const made = JSON.parse(reply.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
    const parts = [made.title, ...(Array.isArray(made.paragraphs) ? made.paragraphs : [])];
    const count = (text, pattern) => text.match(pattern)?.length ?? 0;
    if (parts.length < 4 || !parts.every((part) => typeof part === "string" && count(part, script) > count(part, /\p{L}/gu) / 2)) throw new Error(`empty, too short or not in ${name}`);
    const text = parts.slice(1).map((part) => part.trim()).join("\n\n");
    // Bulbul reads up to 2,500 characters at a time.
    if (text.length < 400 || text.length > 2500) throw new Error(`${text.length} characters, expected 400 to 2,500`);
    const story = {
      id, title: made.title.trim(), language, sample: true,
      label: "Sample story generated with Sarvam. Not a real family story.",
      teller, source: { tale, generatedWith: ["sarvam-105b"] }, createdAt: new Date().toISOString(), text,
    };
    await writeFile(`${dir}/${id}.json`, JSON.stringify(story, null, 2) + "\n");
    return { credits, note: `${text.length} characters` };
  } catch (error) {
    // The credits are already spent, so show the reply instead of losing it.
    return { credits, problem: `${error.message}\n${choices?.[0]?.message?.content ?? "(no reply)"}` };
  }
}

if (!plan && missing.length) {
  if (!process.env.SARVAM_API_KEY) throw new Error("Add SARVAM_API_KEY to .env, then run this with node --env-file=.env");
  await mkdir(dir, { recursive: true });
  const results = await Promise.all(missing.map((tale) => make(tale).catch((error) => ({ credits: 0, problem: error.message }))));
  results.forEach(({ problem, note }, i) => console.log(problem ? `FAIL ${missing[i].id}: ${problem}` : `made ${missing[i].id}: ${note}`));
  console.log(`Requests: ${results.length}. Estimated credits: ${results.reduce((sum, result) => sum + result.credits, 0).toFixed(3)}. Add this run to BUDGETS.md.`);
  if (results.some((result) => result.problem)) process.exitCode = 1;
}
