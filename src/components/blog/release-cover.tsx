import { cn } from "@/lib/utils";

interface ReleaseCoverProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: string;
  file?: string;
  stats: { label: string; value: string }[];
  variant?: "card" | "hero";
  className?: string;
}

export function ReleaseCover({
  eyebrow,
  title,
  subtitle,
  badge = "stable",
  file = "release-notes.md",
  stats,
  variant = "card",
  className,
}: ReleaseCoverProps) {
  const isShortTitle = title.length <= 8;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-100 shadow-xl shadow-emerald-950/10",
        variant === "card" ? "h-full min-h-[248px]" : "",
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-emerald-500/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-teal-500/10 blur-3xl"
      />

      <div className="relative flex h-full flex-col">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
          <span className="h-2 w-2 rounded-full bg-red-500/70" />
          <span className="h-2 w-2 rounded-full bg-amber-500/70" />
          <span className="h-2 w-2 rounded-full bg-emerald-500/70" />
          <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            {file}
          </span>
          <span className="ml-auto rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            {badge}
          </span>
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col justify-between gap-6",
            variant === "hero" ? "p-6 sm:p-8" : "p-5 sm:p-6"
          )}
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-500">
              {eyebrow}
            </p>
            <p
              className={cn(
                "mt-1 font-semibold tracking-tight text-white",
                isShortTitle
                  ? variant === "hero"
                    ? "text-6xl sm:text-7xl"
                    : "text-5xl"
                  : variant === "hero"
                    ? "text-3xl leading-tight sm:text-4xl"
                    : "text-2xl leading-tight sm:text-3xl"
              )}
            >
              {title}
            </p>
            <p className="mt-2 text-xs text-zinc-400">{subtitle}</p>
          </div>

          <div className="space-y-2.5">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-2.5"
              >
                <span className="text-[11px] text-zinc-400">{stat.label}</span>
                <span className="font-mono text-sm font-medium text-emerald-300">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
