export type PromptTextPart = {
  text: string;
  keepTogether: boolean;
};

/**
 * Keep digit groups joined by hyphens (for example, "1-2-3") on one line.
 * The returned parts concatenate to the exact original prompt; no card data is rewritten.
 */
export function splitPromptTextForWrapping(prompt: string): PromptTextPart[] {
  const parts: PromptTextPart[] = [];
  const sequencePattern = /\d+(?:-\d+)+/g;
  let cursor = 0;

  for (const match of prompt.matchAll(sequencePattern)) {
    const start = match.index ?? 0;
    const sequence = match[0];

    if (start > cursor) {
      parts.push({ text: prompt.slice(cursor, start), keepTogether: false });
    }

    parts.push({ text: sequence, keepTogether: true });
    cursor = start + sequence.length;
  }

  if (cursor < prompt.length) {
    parts.push({ text: prompt.slice(cursor), keepTogether: false });
  }

  return parts.length > 0 ? parts : [{ text: prompt, keepTogether: false }];
}
