export {
  createMemoryTask,
  getMemoryTasks,
  getTasksByMemoryId,
  updateMemoryTask,
} from "../memoryStore";

export function getTaskById(id: string) {
  return getMemoryTasks().find((task) => task.id === id);
}

import { getMemoryTasks } from "../memoryStore";
