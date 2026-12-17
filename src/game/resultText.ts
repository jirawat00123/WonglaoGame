export type PromptTextPart = {
  key: string;
  text: string;
  keepTogether: boolean;
};

type TextRange = {
  start: number;
  end: number;
};

type ThaiWordSegment = {
  segment: string;
  index: number;
  isWordLike?: boolean;
};

type ThaiSegmenter = {
  segment(input: string): Iterable<ThaiWordSegment>;
};

type ThaiSegmenterConstructor = new (
  locales?: string | string[],
  options?: { granularity: "word" },
) => ThaiSegmenter;

/**
 * Keep numeric hyphen groups (for example, "1-2-3") and Thai mai-yamok suffixes
 * with their preceding word. The returned parts always concatenate to the exact
 * original prompt; no card wording or punctuation is rewritten.
 */
export function splitPromptTextForWrapping(prompt: string): PromptTextPart[] {
  const ranges: TextRange[] = [];
  const sequencePattern = /\d+(?:-\d+)+/g;

  for (const match of prompt.matchAll(sequencePattern)) {
    const start = match.index ?? 0;
    ranges.push({ start, end: start + match[0].length });
  }

  const segmenterConstructor = (Intl as typeof Intl & { Segmenter?: ThaiSegmenterConstructor })
    .Segmenter;

  if (segmenterConstructor) {
    const segments = [...new segmenterConstructor("th", { granularity: "word" }).segment(prompt)];

    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index];
      if (!segment || !segment.segment.includes("ๆ")) continue;

      if (segment.segment === "ๆ") {
        let previousIndex = index - 1;
        while (previousIndex >= 0 && !segments[previousIndex]?.isWordLike) {
          previousIndex -= 1;
        }

        const previousWord = segments[previousIndex];
        if (previousWord) {
          ranges.push({
            start: previousWord.index,
            end: segment.index + segment.segment.length,
          });
        }
      } else {
        ranges.push({
          start: segment.index,
          end: segment.index + segment.segment.length,
        });
      }
    }
  }

  ranges.sort((left, right) => left.start - right.start);
  const mergedRanges: TextRange[] = [];

  for (const range of ranges) {
    const previous = mergedRanges.at(-1);
    if (previous && range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end);
    } else {
      mergedRanges.push({ ...range });
    }
  }

  const parts: PromptTextPart[] = [];
  let cursor = 0;

  for (const range of mergedRanges) {
    if (range.start > cursor) {
      parts.push({
        key: `text-${cursor}`,
        text: prompt.slice(cursor, range.start),
        keepTogether: false,
      });
    }

    if (range.end > cursor) {
      const start = Math.max(cursor, range.start);
      parts.push({
        key: `sequence-${start}`,
        text: prompt.slice(start, range.end),
        keepTogether: true,
      });
      cursor = range.end;
    }
  }

  if (cursor < prompt.length) {
    parts.push({ key: `text-${cursor}`, text: prompt.slice(cursor), keepTogether: false });
  }

  return parts.length > 0 ? parts : [{ key: "text-0", text: prompt, keepTogether: false }];
}
