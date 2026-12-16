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
 * The wheel component owns winnerIndex. This function only selects a card
 * from the exact category at that index; it never selects another category.
 */
export function chooseWheelRound(
  winnerIndex: number,
  categories: WheelCategory[],
  drawHistory: DrawHistory = {},
  random: () => number = Math.random,
): WheelRound {
  if (!Number.isInteger(winnerIndex) || winnerIndex < 0 || winnerIndex >= categories.length) {
    throw new Error("Winner index must refer to an existing wheel category.");
  }

  const category = categories[winnerIndex];

  if (!category) {
    throw new Error("The winning category does not exist.");
  }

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
 * Place the center of the selected segment under the fixed pointer at -90deg.
 * Segment geometry is centered at -90 + index * step, so the angular offset
 * is exactly -winnerIndex * step.
 */
export function getWheelTargetRotation(
  currentRotation: number,
  winnerIndex: number,
  segmentCount: number,
  fullTurns = 5,
): number {
  if (
    segmentCount <= 0 ||
    !Number.isInteger(winnerIndex) ||
    winnerIndex < 0 ||
    winnerIndex >= segmentCount
  ) {
    throw new Error("Winning index must refer to a valid wheel segment.");
  }

  const step = 360 / segmentCount;
  const currentModulo = ((currentRotation % 360) + 360) % 360;
  const alignmentDelta = (((-winnerIndex * step - currentModulo) % 360) + 360) % 360;

  return currentRotation + 360 * Math.max(0, fullTurns) + alignmentDelta;
}
