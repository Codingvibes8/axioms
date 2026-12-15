import * as React from "react";
import { AlertTriangle, FlaskConical, Info, SlidersHorizontal } from "lucide-react";
import type { BlogBlock, BlogCalloutTone } from "@/lib/blog";
import { slugifyHeading } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { InlineText } from "./inline-text";

interface ToneStyle {
  icon: React.ComponentType<{ className?: string }>;
  defaultLabel: string;
  container: string;
  iconWrap: string;
  label: string;
}

const toneStyles: Record<BlogCalloutTone, ToneStyle> = {
  setting: {
    icon: SlidersHorizontal,
    defaultLabel: "Setting",
    container: "border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/60",
    iconWrap:
      "border-zinc-200 bg-white text-emerald-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-emerald-400",
    label: "text-emerald-700 dark:text-emerald-400",
  },
  preview: {
    icon: FlaskConical,
    defaultLabel: "Preview",
    container: "border-emerald-500/20 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]",
    iconWrap:
      "border-emerald-500/30 bg-white text-emerald-600 dark:bg-zinc-950 dark:text-emerald-400",
    label: "text-emerald-700 dark:text-emerald-400",
  },
  note: {
    icon: Info,
    defaultLabel: "Note",
    container: "border-blue-500/20 bg-blue-500/[0.06] dark:bg-blue-500/[0.08]",
    iconWrap: "border-blue-500/30 bg-white text-blue-600 dark:bg-zinc-950 dark:text-blue-400",
    label: "text-blue-700 dark:text-blue-400",
  },
  warning: {
    icon: AlertTriangle,
    defaultLabel: "Heads up",
    container: "border-amber-500/25 bg-amber-500/[0.07] dark:bg-amber-500/[0.08]",
    iconWrap: "border-amber-500/30 bg-white text-amber-600 dark:bg-zinc-950 dark:text-amber-400",
    label: "text-amber-700 dark:text-amber-400",
  },
};

function Callout({ block }: { block: Extract<BlogBlock, { type: "callout" }> }) {
  const tone = toneStyles[block.tone];
  const Icon = tone.icon;

  return (
    <aside className={cn("my-8 overflow-hidden rounded-xl border", tone.container)}>
      <div className="flex gap-3 p-5 sm:gap-4">
        <div
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
            tone.iconWrap
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
              className={cn(
                "text-[11px] font-semibold uppercase tracking-[0.16em]",
                tone.label
              )}
            >
              {block.label ?? tone.defaultLabel}
            </span>
            {block.title && (
              <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                {block.title}
              </span>
            )}
          </div>

          {block.settings && (
            <div className="mt-3 flex flex-col gap-2">
              {block.settings.map((setting) => (
                <div key={setting.key} className="flex flex-wrap items-center gap-2">
                  <code className="break-all rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-xs font-medium text-zinc-800 shadow-sm dark:border-zinc-700/80 dark:bg-zinc-950 dark:text-emerald-200">
                    {setting.key}
                  </code>
                  {setting.note && (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      <InlineText text={setting.note} />
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {block.text && (
            <p className="mt-2.5 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
              <InlineText text={block.text} />
            </p>
          )}

          {block.items && (
            <ul className="mt-3 space-y-1.5">
              {block.items.map((item) => (
                <li
                  key={item}
                  className="text-sm leading-6 text-zinc-600 dark:text-zinc-300"
                >
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}

function Rating({ block }: { block: Extract<BlogBlock, { type: "rating" }> }) {
  const score = Number(block.score);
  const outOf = Number(block.outOf);
  const percent = Number.isFinite(score / outOf) ? Math.min(100, (score / outOf) * 100) : 0;

  return (
    <div className="relative my-10 overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 p-6 text-white sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
            The verdict
          </p>
          <p className="mt-3 text-2xl font-semibold tracking-tight">{block.label}</p>
          <p className="mt-2 text-sm leading-6 text-zinc-300">{block.text}</p>
        </div>
        <div className="shrink-0 sm:text-right">
          <div className="font-semibold leading-none">
            <span className="text-5xl">{block.score}</span>
            <span className="text-lg text-zinc-400">/{block.outOf}</span>
          </div>
          <p className="mt-2 text-xs uppercase tracking-[0.14em] text-zinc-400">
            Axiom score
          </p>
        </div>
      </div>
      <div className="relative mt-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-emerald-400"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function CodeBlock({ block }: { block: Extract<BlogBlock, { type: "code" }> }) {
  return (
    <figure className="my-7 overflow-hidden rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-100 shadow-xl shadow-emerald-950/10">
      {(block.filename || block.caption) && (
        <figcaption className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            {block.filename ?? block.lang}
          </span>
          {block.caption && (
            <span className="ml-auto text-[11px] text-zinc-500">{block.caption}</span>
          )}
        </figcaption>
      )}
      <pre className="overflow-x-auto p-4 text-[12.5px] leading-6">
        <code className="font-mono">{block.code}</code>
      </pre>
    </figure>
  );
}

function Table({ block }: { block: Extract<BlogBlock, { type: "table" }> }) {
  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900/60">
            <tr>
              {block.headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="border-b border-zinc-200 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
                >
                  <InlineText text={header} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {block.rows.map((row) => (
              <tr key={row.join("|")} className="align-top">
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${cellIndex}-${cell}`}
                    className="px-4 py-3 text-[13.5px] leading-6 text-zinc-600 first:text-zinc-900 dark:text-zinc-300 dark:first:text-zinc-100"
                  >
                    <InlineText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.caption && (
        <figcaption className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-500">
          {block.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function PostBody({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const id = slugifyHeading(block.text);
            if (block.level === 2) {
              return (
                <h2
                  key={index}
                  id={id}
                  className="mt-14 scroll-mt-28 text-2xl font-semibold tracking-tight text-zinc-900 before:mb-5 before:block before:h-px before:w-10 before:bg-emerald-500/70 before:content-[''] dark:text-white sm:text-[26px]"
                >
                  <InlineText text={block.text} />
                </h2>
              );
            }
            return (
              <h3
                key={index}
                id={id}
                className="mt-9 scroll-mt-28 text-lg font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-xl"
              >
                <InlineText text={block.text} />
              </h3>
            );
          }
          case "paragraph":
            return (
              <p
                key={index}
                className="mt-5 text-[15.5px] leading-[1.8] text-zinc-600 dark:text-zinc-300"
              >
                <InlineText text={block.text} />
              </p>
            );
          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag key={index} className="mt-5 space-y-3">
                {block.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-[15.5px] leading-[1.75] text-zinc-600 dark:text-zinc-300"
                  >
                    <span
                      aria-hidden
                      className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                    />
                    <span>
                      <InlineText text={item} />
                    </span>
                  </li>
                ))}
              </ListTag>
            );
          }
          case "table":
            return (
              <figure key={index} className="my-8">
                <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white/60 dark:border-zinc-800 dark:bg-zinc-900/40">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/70">
                        {block.headers.map((header) => (
                          <th
                            key={header}
                            scope="col"
                            className="px-4 py-3 align-bottom text-xs font-semibold uppercase tracking-[0.08em] text-zinc-700 dark:text-zinc-200"
                          >
                            <InlineText text={header} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row) => (
                        <tr
                          key={row[0]}
                          className="border-b border-zinc-200/70 last:border-0 dark:border-zinc-800/70"
                        >
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className={cn(
                                "px-4 py-3 align-top text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-300",
                                cellIndex === 0 && "font-medium text-zinc-800 dark:text-zinc-200"
                              )}
                            >
                              <InlineText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.caption && (
                  <figcaption className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-500">
                    <InlineText text={block.caption} />
                  </figcaption>
                )}
              </figure>
            );
          case "callout":
            return <Callout key={index} block={block} />;
          case "table":
            return <Table key={index} block={block} />;
          case "code":
            return <CodeBlock key={index} block={block} />;
          case "rating":
            return <Rating key={index} block={block} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
