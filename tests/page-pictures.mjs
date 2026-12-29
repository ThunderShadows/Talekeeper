import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

test("only complete, captioned sample illustrations replace the cover", async () => {
  const cwd = process.cwd();
  const dir = await mkdtemp(join(tmpdir(), "talekeeper-pictures-"));
  const story = { sample: true, id: "test-book", pages: [{}, {}] };
  const folder = join(dir, "seed/storybooks", story.id);
  const pictures = ["A kite takes off", "A kite lands"].map((alt, i) => ({
    alt, src: `https://example.public.blob.vercel-storage.com/art/page-${i + 1}.webp`,
  }));
  await mkdir(folder, { recursive: true });
  process.chdir(dir);
  try {
    const { samplePictures } = await import("../lib/seed.ts");
    assert.equal(await samplePictures(story), undefined);
    const file = join(folder, "illustrations.json");
    for (const invalid of ["{", "null", [null, null], pictures.slice(1),
      [pictures[0], { ...pictures[1], alt: " " }], [pictures[0], { src: "https://example.org/a.webp", alt: "Kite" }]]) {
      await writeFile(file, typeof invalid === "string" ? invalid : JSON.stringify(invalid));
      assert.equal(await samplePictures(story), undefined);
    }
    await writeFile(file, JSON.stringify(pictures));
    assert.deepEqual(await samplePictures(story), pictures);
    assert.equal(await samplePictures({ ...story, sample: false }), undefined);
  } finally {
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  }
});
