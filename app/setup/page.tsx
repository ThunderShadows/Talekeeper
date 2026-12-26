import type { Metadata } from "next";
import { SetupQuestions } from "./questions";

export const metadata: Metadata = { title: "For parents · TaleKeeper" };
export const dynamic = "force-static";

export default function SetupPage() {
  return <main><SetupQuestions /></main>;
}
