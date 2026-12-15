import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPost } from "@/lib/blog";
import { formatPostDate, getPostReadingTime } from "@/lib/blog";
import { Badge } from "@/components/ui/badge";
import { ReleaseCover } from "./release-cover";

export function BlogCard({ post }: { post: BlogPost }) {
  const readingTime = getPostReadingTime(post);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-300 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/[0.06] dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="success" className="rounded-full">
                {post.category}
              </Badge>
              <span className="text-xs text-zinc-500 dark:text-zinc-500">
                {formatPostDate(post.date)}
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-600">·</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-500">
                {readingTime} min read
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
              <Link href={`/blog/${post.slug}`} className="focus-visible:outline-none">
                <span className="absolute inset-0" aria-hidden />
                {post.title}
              </Link>
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {post.excerpt}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
              {post.author.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {post.author.name}
              </p>
              <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-500">
                {post.author.role}
              </p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Read post
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>

        <div className="border-t border-zinc-200 p-4 md:border-l md:border-t-0 dark:border-zinc-800">
          <ReleaseCover {...post.cover} stats={post.stats} />
        </div>
      </div>
    </article>
  );
}
