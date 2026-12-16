import type { WheelCard } from "../data/wheelContent";

type OptionalCardLayers = WheelCard & {
  condition?: string;
  action?: string;
};

export type WheelResultPresentation = {
  condition?: string;
  action: string;
};

/**
 * Keep the current single-prompt deck untouched. Only display separate
 * condition/action lines when the card data explicitly supplies those fields.
 */
export function getWheelResultPresentation(card: WheelCard): WheelResultPresentation {
  const layeredCard = card as OptionalCardLayers;
  const condition = layeredCard.condition?.trim();
  const action = layeredCard.action?.trim() || card.prompt;

  return condition ? { condition, action } : { action };
}
