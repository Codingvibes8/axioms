import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Star, Tag } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { BlogCard } from "@/components/blog/blog-card";
import { PostBody } from "@/components/blog/post-body";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ReleaseCover } from "@/components/blog/release-cover";
import { SharePost } from "@/components/blog/share-post";
import { MobileTableOfContents, TableOfContents } from "@/components/blog/table-of-contents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  getPostReadingTime,
  getTableOfContents,
} from "@/lib/blog";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Post not found" };
  }

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    authors: [{ name: post.author.name }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: [post.author.name],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const toc = getTableOfContents(post.blocks);
  const readingTime = getPostReadingTime(post);
  const related = getAllPosts().filter((item) => item.slug !== post.slug);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <ReadingProgress />
      <SiteNav />

      <header className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(55% 75% at 12% 0%, rgba(16,185,129,0.14), transparent 60%), radial-gradient(45% 65% at 92% 8%, rgba(20,184,166,0.10), transparent 60%)",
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

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" />
            All posts
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="success">{post.category}</Badge>
                {post.rating && (
                  <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-white/60 dark:bg-zinc-900/60">
                    <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                    {post.rating.score}/{post.rating.outOf} · {post.rating.label}
                  </Badge>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl lg:text-[44px] lg:leading-[1.1] dark:text-white">
                {post.title}
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                {post.deck}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                    {post.author.initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-white">
                      {post.author.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-500">
                      {post.author.role}
                    </p>
                  </div>
                </div>

                <span aria-hidden className="hidden h-8 w-px bg-zinc-200 sm:block dark:bg-zinc-800" />

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatPostDate(post.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {readingTime} min read
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-zinc-400" />
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200 bg-white/70 px-2.5 py-1 text-[11px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <ReleaseCover {...post.cover} stats={post.stats} variant="hero" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:py-16">
          <article className="mx-auto w-full min-w-0 max-w-[70ch] lg:mx-0">
            <MobileTableOfContents items={toc} />
            <PostBody blocks={post.blocks} />

            <div className="mt-12 rounded-2xl border border-zinc-200 bg-white/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-sm font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {post.author.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {post.author.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Topics: {post.tags.slice(0, 3).join(" · ")}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Axiom builds zero-trust secrets infrastructure for human teams and the agents that
                work beside them. If you are wiring agent tokens into CI or long-running remote
                sessions, the audit trail is the feature — not an afterthought.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="outline" asChild>
                <Link href="/blog">
                  <ArrowLeft className="h-4 w-4" />
                  Back to all posts
                </Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard">
                  Open the dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              <TableOfContents items={toc} />
              <SharePost />
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="border-t border-zinc-200 py-12 dark:border-zinc-800">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              More from the journal
            </h2>
            <div className="mt-6 space-y-6">
              {related.map((item) => (
                <BlogCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
