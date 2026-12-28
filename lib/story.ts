// The shape of a finished story. Described for humans in docs/STORY_CONTRACT.md.
export type StoryPage = { text: string; audio: string };

export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  /** Extra spoken answers that also count as right. */
  acceptedAnswers: string[];
  /** An event, a name or thing or number, or how a character felt. Older books don't say. */
  measures?: "remember" | "detail" | "feeling";
};

export type Story = {
  contractVersion: 1;
  id: string;
  title: string;
  language: string;
  teller: { name: string; relation?: string };
  createdAt: string;
  sample: boolean;
  source?: { tale: string; generatedWith: string[] };
  transcript?: string;
  pages: StoryPage[];
  quiz: QuizQuestion[];
};
