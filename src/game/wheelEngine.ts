import type { WheelCategory, WheelCategoryId } from "../data/wheelContent";

export type DrawHistory = Partial<Record<WheelCategoryId, string[]>>;

export type WheelRound = {
  category: WheelCategory;
  card: WheelCategory["cards"][number];
  nextDrawHistory: DrawHistory;
};

function pickIndex(length: number, random: () => number): number {
  if (length <= 0) {
    throw new Error("Cannot choose an item from an empty list.");
  }

  const value = random();
  const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), 0.999999999) : 0;
  return Math.floor(safeValue * length);
}

/**
 * Pick a category first, then a card belonging to that category.
 * Cards are not repeated within a category until that category's pool is exhausted.
 */
export function chooseWheelRound(
  categories: WheelCategory[],
  drawHistory: DrawHistory = {},
  random: () => number = Math.random,
): WheelRound {
  if (categories.length === 0) {
    throw new Error("At least one wheel category is required.");
  }

  const category = categories[pickIndex(categories.length, random)];

  if (category.cards.length === 0) {
    throw new Error(`Category "${category.id}" does not contain any cards.`);
  }

  const alreadyDrawn = drawHistory[category.id] ?? [];
  let availableCards = category.cards.filter((card) => !alreadyDrawn.includes(card.id));
  const nextDrawHistory: DrawHistory = { ...drawHistory };

  if (availableCards.length === 0) {
    availableCards = category.cards;
    nextDrawHistory[category.id] = [];
  }

  const card = availableCards[pickIndex(availableCards.length, random)];

  nextDrawHistory[category.id] = [...(nextDrawHistory[category.id] ?? []), card.id];

  return { category, card, nextDrawHistory };
}

/**
 * Calculate a clockwise rotation that places the selected segment's center
 * under the fixed pointer at the top of the wheel.
 */
export function getWheelTargetRotation(
  currentRotation: number,
  winningIndex: number,
  segmentCount: number,
  fullTurns = 5,
): number {
  if (segmentCount <= 0 || winningIndex < 0 || winningIndex >= segmentCount) {
    throw new Error("Winning index must refer to a valid wheel segment.");
  }

  const segmentSize = 360 / segmentCount;
  const segmentCenter = -90 + winningIndex * segmentSize + segmentSize / 2;
  const currentNormalized = ((currentRotation % 360) + 360) % 360;
  const targetNormalized = (((270 - segmentCenter) % 360) + 360) % 360;
  const alignmentDelta = (targetNormalized - currentNormalized + 360) % 360;

  return currentRotation + Math.max(0, fullTurns) * 360 + alignmentDelta;
}
