export type InlineTokenType = "text" | "strong" | "em" | "code";

export interface InlineToken {
  type: InlineTokenType;
  value: string;
}

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;

/**
 * Parses the small inline subset used in blog content: **bold**, *italic*
 * and `inline code`. Kept dependency-free and safe to render as React nodes
 * (no HTML is ever injected).
 */
export function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      tokens.push({ type: "text", value: text.slice(cursor, index) });
    }

    const raw = match[0];
    if (raw.startsWith("**")) {
      tokens.push({ type: "strong", value: raw.slice(2, -2) });
    } else if (raw.startsWith("`")) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else {
      tokens.push({ type: "em", value: raw.slice(1, -1) });
    }

    cursor = index + raw.length;
  }

  if (cursor < text.length) {
    tokens.push({ type: "text", value: text.slice(cursor) });
  }

  return tokens;
}

/** Strips inline markdown so text can be measured, searched or summarised. */
export function stripInlineMarkup(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\*([^*]+)\*/g, "$1");
}
