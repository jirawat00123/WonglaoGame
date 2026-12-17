export type PromptTextPart = {
  key: string;
  text: string;
  keepTogether: boolean;
};

/**
 * Keep digit groups joined by hyphens (for example, "1-2-3") on one line.
 * The returned parts concatenate to the exact original prompt; no card data is rewritten.
 */
export function splitPromptTextForWrapping(prompt: string): PromptTextPart[] {
  const parts: PromptTextPart[] = [];
  const sequencePattern = /\d+(?:-\d+)+|\S+\s*ๆ/g;
  let cursor = 0;

  for (const match of prompt.matchAll(sequencePattern)) {
    const start = match.index ?? 0;
    const sequence = match[0];

    if (start > cursor) {
      parts.push({ key: `text-${cursor}`, text: prompt.slice(cursor, start), keepTogether: false });
    }

    parts.push({ key: `sequence-${start}`, text: sequence, keepTogether: true });
    cursor = start + sequence.length;
  }

  if (cursor < prompt.length) {
    parts.push({ key: `text-${cursor}`, text: prompt.slice(cursor), keepTogether: false });
  }

  return parts.length > 0 ? parts : [{ key: "text-0", text: prompt, keepTogether: false }];
}
