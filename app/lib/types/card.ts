export type MemoryCardDifficulty = "new" | "easy" | "again";

export type MemoryCard = {
  id: string;
  sourceMemoryId: string;
  question: string;
  answer: string;
  difficulty: MemoryCardDifficulty;
  nextReviewAt: string;
  createdAt: string;
  updatedAt: string;
};
