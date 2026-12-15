import type { Metadata } from "next";
import { PenLine, Rss, Sparkles } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { BlogCard } from "@/components/blog/blog-card";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Release reviews, security deep dives, and field notes from the team building secrets infrastructure for autonomous software.",
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const tags = Array.from(new Set(posts.flatMap((post) => post.tags)));

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteNav />

      <header className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(60% 80% at 15% 0%, rgba(16,185,129,0.14), transparent 60%), radial-gradient(50% 70% at 90% 10%, rgba(20,184,166,0.10), transparent 60%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(120,120,130,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,120,130,0.08) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <Rss className="h-3.5 w-3.5" />
              Axiom Journal
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl lg:text-[56px] lg:leading-[1.05] dark:text-white">
              Field notes from the{" "}
              <span className="text-emerald-600 dark:text-emerald-400">agent workflow</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              Release reviews, security deep dives, and shipping notes from the team building
              secrets infrastructure for autonomous software.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                  Latest posts
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
                  {posts.length} published · updated regularly
                </p>
              </div>
              <span className="hidden items-center gap-1.5 text-xs text-zinc-500 sm:inline-flex dark:text-zinc-500">
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                Long-form, no fluff
              </span>
            </div>

            <div className="space-y-6">
              {posts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-zinc-200 bg-white/70 p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                <PenLine className="h-3.5 w-3.5 text-emerald-500" />
                About this journal
              </div>
              <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                We build Axiom, a secrets manager for AI agents. This is where we write down what
                we learn testing the tools, runtimes, and workflows that autonomous software
                actually depends on.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white/70 p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                Topics
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 p-5 text-white">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl"
              />
              <p className="relative text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                One thing to remember
              </p>
              <p className="relative mt-3 text-sm leading-6 text-zinc-300">
                An agent token should never be a master key. Scope it, expire it, and keep the
                audit trail.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
