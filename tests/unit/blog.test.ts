import { describe, expect, it } from "vitest";
import { parseInline, stripInlineMarkup } from "@/lib/blog-inline";
import {
  estimateReadingTime,
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  getPostReadingTime,
  getTableOfContents,
  slugifyHeading,
} from "@/lib/blog";

describe("parseInline", () => {
  it("returns a single text token for plain text", () => {
    expect(parseInline("hello world")).toEqual([{ type: "text", value: "hello world" }]);
  });

  it("parses bold, italic and inline code", () => {
    expect(parseInline("a **b** *c* `d`")).toEqual([
      { type: "text", value: "a " },
      { type: "strong", value: "b" },
      { type: "text", value: " " },
      { type: "em", value: "c" },
      { type: "text", value: " " },
      { type: "code", value: "d" },
    ]);
  });

  it("leaves unmatched markers as plain text", () => {
    expect(parseInline("a *b and `c")).toEqual([{ type: "text", value: "a *b and `c" }]);
  });

  it("strips markup without dropping content", () => {
    expect(stripInlineMarkup("Use **this** `now` and *later*")).toBe("Use this now and later");
  });
});

describe("slugifyHeading", () => {
  it("normalises punctuation, parentheses and versions", () => {
    expect(slugifyHeading("Keep agents going (preview)")).toBe("keep-agents-going-preview");
    expect(slugifyHeading("Extension authoring: Agent Host Protocol 1.1.0")).toBe(
      "extension-authoring-agent-host-protocol-1-1-0"
    );
    expect(slugifyHeading("Rust-based **WebAssembly** diff algorithm")).toBe(
      "rust-based-webassembly-diff-algorithm"
    );
  });

  it("keeps ampersands readable", () => {
    expect(slugifyHeading("Team & RBAC")).toBe("team-and-rbac");
  });
});

describe("table of contents", () => {
  it("contains only headings with unique ids", () => {
    const post = getPostBySlug("vs-code-1-148-agent-workflow-review");
    expect(post).toBeDefined();

    const toc = getTableOfContents(post!.blocks);
    expect(toc.length).toBeGreaterThan(5);
    expect(toc.every((item) => item.level === 2 || item.level === 3)).toBe(true);

    const ids = toc.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("remote-agents-get-real-attention");
  });
});

describe("reading time", () => {
  it("counts words across block types", () => {
    const blocks = [
      { type: "paragraph" as const, text: "one two three" },
      { type: "list" as const, items: ["four five", "six"] },
      { type: "heading" as const, level: 2 as const, text: "seven eight" },
    ];
    expect(estimateReadingTime(blocks, 220)).toBe(1);
    expect(estimateReadingTime(blocks, 2)).toBe(4);
  });

  it("includes code and table content", () => {
    const blocks = [
      { type: "code" as const, code: "select one from two" },
      { type: "table" as const, headers: ["a"], rows: [["b"]] },
      { type: "callout" as const, tone: "note" as const, text: "callout words here" },
    ];
    expect(estimateReadingTime(blocks, 20)).toBe(1);
    expect(estimateReadingTime(blocks, 3)).toBe(3);
  });

  it("returns a realistic estimate for the release review", () => {
    const post = getPostBySlug("vs-code-1-148-agent-workflow-review");
    expect(post).toBeDefined();
    expect(getPostReadingTime(post!)).toBeGreaterThanOrEqual(5);
  });
});

describe("production-ready drizzle checklist", () => {
  const post = getPostBySlug("production-ready-drizzle-neon-checklist");

  it("is published ahead of the release review", () => {
    expect(getAllPosts()[0].slug).toBe("production-ready-drizzle-neon-checklist");
  });

  it("renders code, tables and unique heading anchors", () => {
    expect(post).toBeDefined();

    const types = new Set(post!.blocks.map((block) => block.type));
    expect(types.has("code")).toBe(true);
    expect(types.has("table")).toBe(true);

    const ids = getTableOfContents(post!.blocks).map((item) => item.id);
    expect(ids.length).toBeGreaterThan(6);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("the-checklist");
  });

  it("uses a cover that matches the post rather than the release template", () => {
    expect(post!.cover.title).toBe("Drizzle + Neon");
    expect(post!.cover.file).toBe("src/lib/db/index.ts");
  });
});

describe("posts", () => {
  it("sorts newest first", () => {
    const dates = getAllPosts().map((post) => post.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("finds a post by slug and returns undefined otherwise", () => {
    expect(getPostBySlug("vs-code-1-148-agent-workflow-review")?.category).toBe("Release Review");
    expect(getPostBySlug("does-not-exist")).toBeUndefined();
  });

  it("formats dates in UTC", () => {
    expect(formatPostDate("2026-11-25")).toBe("November 25, 2026");
  });
});
