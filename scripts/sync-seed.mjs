// Copies seed/storybooks to public/seed/storybooks so the audio is served as static files.
import { cp, rm } from "node:fs/promises";
await rm("public/seed/storybooks", { recursive: true, force: true });
await cp("seed/storybooks", "public/seed/storybooks", { recursive: true });
