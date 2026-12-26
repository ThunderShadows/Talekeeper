// Checks every storybook in seed/storybooks against docs/STORY_CONTRACT.md.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = "seed/storybooks";
const languages = ["bn-IN","en-IN","gu-IN","hi-IN","kn-IN","ml-IN","mr-IN","od-IN","pa-IN","ta-IN","te-IN"];
const text = (v) => typeof v === "string" && v.trim().length > 0;
let failed = 0;
const ids = readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

for (const id of ids) {
  const errors = [];
  const need = (ok, message) => { if (!ok) errors.push(message); };
  try {
    const s = JSON.parse(readFileSync(path.join(root, id, "story.json"), "utf8"));
    need(s.contractVersion === 1, "contractVersion must be 1");
    need(s.id === id && /^[a-z0-9-]+$/.test(id), "id must match the folder name (a-z, 0-9, -)");
    need(text(s.title), "title is missing");
    need(languages.includes(s.language), "language is not a supported code");
    need(text(s.teller?.name), "teller.name is missing");
    need(!Number.isNaN(Date.parse(s.createdAt)), "createdAt is not a date");
    need(typeof s.sample === "boolean", "sample must be true or false");
    if (s.sample) need(text(s.source?.tale) && s.source?.generatedWith?.length > 0, "samples need source.tale and source.generatedWith");
    need(s.pages?.length >= 3, "at least 3 pages are needed");
    (s.pages ?? []).forEach((p, i) => {
      need(text(p.text) && p.text.length <= 2500, `page ${i + 1}: text is missing or over 2,500 characters`);
      const file = path.join(root, id, path.basename(p.audio ?? ""));
      need(p.audio === `/seed/storybooks/${id}/${path.basename(p.audio ?? "")}`, `page ${i + 1}: audio path is wrong`);
      need(existsSync(file) && statSync(file).isFile() && statSync(file).size > 1000, `page ${i + 1}: audio file is missing or empty`);
    });
    need([2, 3].includes(s.quiz?.length), "2 quiz questions are needed, or 3 in older books");
    (s.quiz ?? []).forEach((q, i) => {
      need(text(q.question), `question ${i + 1}: text is missing`);
      need(q.options?.length === 3 && q.options.every(text) && new Set(q.options).size === 3, `question ${i + 1}: needs 3 different options`);
      need([0, 1, 2].includes(q.answerIndex), `question ${i + 1}: answerIndex must be 0, 1 or 2`);
      need([undefined, "remember", "detail", "feeling"].includes(q.measures), `question ${i + 1}: measures must be remember, detail or feeling`);
      need(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.every(text), `question ${i + 1}: acceptedAnswers must be a list of text`);
    });
  } catch (e) { errors.push(e.message); }
  console.log(errors.length ? `FAIL ${id}\n  - ${errors.join("\n  - ")}` : `ok   ${id}`);
  failed += errors.length ? 1 : 0;
}
if (ids.length === 0) { console.log("FAIL no storybooks found"); failed = 1; }
process.exit(failed ? 1 : 0);
