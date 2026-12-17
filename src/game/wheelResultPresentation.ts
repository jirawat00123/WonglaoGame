import type { WheelCard } from "../data/wheelContent";

export type WheelResultPresentation = {
  title: string;
  condition?: string;
  action: string;
};

/**
 * The card data owns the three visible text layers. Keep the original prompt
 * alongside them as a source copy for review and regression checks.
 */
export function getWheelResultPresentation(card: WheelCard): WheelResultPresentation {
  const condition = card.condition?.trim();

  return {
    title: card.title,
    ...(condition ? { condition } : {}),
    action: card.action.trim(),
  };
}
