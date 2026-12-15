"use client";

import * as React from "react";
import type { BlogTocItem } from "@/lib/blog";
import { cn } from "@/lib/utils";

export function TableOfContents({ items }: { items: BlogTocItem[] }) {
  const [activeId, setActiveId] = React.useState<string>(items[0]?.id ?? "");

  React.useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const link = (item: BlogTocItem) => (
    <a
      href={`#${item.id}`}
      onClick={() => setActiveId(item.id)}
      className={cn(
        "-ml-px block border-l-2 py-1 pr-2 text-[13px] leading-5 transition-colors",
        item.level === 3 ? "pl-6 text-[12.5px]" : "pl-3 font-medium",
        activeId === item.id
          ? "border-emerald-500 text-zinc-900 dark:text-white"
          : "border-transparent text-zinc-500 hover:border-zinc-400 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      )}
    >
      {item.text}
    </a>
  );

  return (
    <nav aria-label="On this page" className="rounded-xl border border-zinc-200 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
        On this page
      </p>
      <ul className="mt-3 max-h-[calc(100vh-14rem)] space-y-0.5 overflow-y-auto border-l border-zinc-200 pr-1 dark:border-zinc-800">
        {items.map((item) => (
          <li key={item.id}>{link(item)}</li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileTableOfContents({ items }: { items: BlogTocItem[] }) {
  if (items.length === 0) return null;

  return (
    <details className="mb-8 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 lg:hidden dark:border-zinc-800 dark:bg-zinc-900/40">
      <summary className="cursor-pointer text-sm font-medium text-zinc-900 dark:text-white">
        On this page
      </summary>
      <ul className="mt-3 space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${item.id}`}
              className="text-sm text-zinc-600 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
