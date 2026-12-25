// The shape of a finished story. Described for humans in docs/STORY_CONTRACT.md.
export type StoryPage = { text: string; audio: string };

export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  /** Extra spoken answers that also count as right. */
  acceptedAnswers: string[];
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
