export {
  createMemoryCard,
  getCardsByMemoryId,
  getMemoryCards,
  updateMemoryCard,
} from "../memoryStore";

export function getCardById(id: string) {
  return getMemoryCards().find((card) => card.id === id);
}

import { getMemoryCards } from "../memoryStore";
