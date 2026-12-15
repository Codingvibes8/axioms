import * as React from "react";
import { parseInline } from "@/lib/blog-inline";

export function InlineText({ text }: { text: string }) {
  const tokens = parseInline(text);

  return (
    <>
      {tokens.map((token, index) => {
        switch (token.type) {
          case "strong":
            return (
              <strong key={index} className="font-semibold text-zinc-900 dark:text-white">
                {token.value}
              </strong>
            );
          case "em":
            return <em key={index}>{token.value}</em>;
          case "code":
            return (
              <code
                key={index}
                className="break-words rounded-md border border-zinc-200 bg-zinc-100/80 px-1.5 py-0.5 font-mono text-[0.82em] font-medium text-zinc-800 dark:border-zinc-700/80 dark:bg-zinc-800/70 dark:text-emerald-200"
              >
                {token.value}
              </code>
            );
          default:
            return <React.Fragment key={index}>{token.value}</React.Fragment>;
        }
      })}
    </>
  );
}
