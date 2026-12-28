import Link from "next/link";
import { W } from "@/lib/words";
import { Say } from "./say";

export default function NotFound() {
  return (
    <main>
      <h1><Say words={W.notFound} /></h1>
      <p><Say words={W.notFoundWhy} /></p>
      <p><Link className="button" href="/"><Say words={W.toToday} /></Link></p>
      <p><Link className="button quiet" href="/#books"><Say words={W.toShelf} /></Link></p>
      <p><Link className="button quiet" href="/record"><Say words={W.tellStory} /></Link></p>
    </main>
  );
}
