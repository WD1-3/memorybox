export type MemoryTaskStatus = "todo" | "doing" | "done";

export type MemoryTask = {
  id: string;
  sourceMemoryId: string;
  spaceId?: string | null;
  title: string;
  description: string;
  status: MemoryTaskStatus;
  createdAt: string;
  updatedAt: string;
};
