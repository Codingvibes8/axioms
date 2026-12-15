import { stripInlineMarkup } from "./blog-inline";

export type BlogCalloutTone = "setting" | "preview" | "note" | "warning";

export interface BlogSetting {
  key: string;
  note?: string;
}

export type BlogBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "table"; headers: string[]; rows: string[][]; caption?: string }
  | {
      type: "code";
      code: string;
      lang?: string;
      filename?: string;
      caption?: string;
    }
  | {
      type: "callout";
      tone: BlogCalloutTone;
      label?: string;
      title?: string;
      text?: string;
      items?: string[];
      settings?: BlogSetting[];
    }
  | { type: "rating"; score: string; outOf: string; label: string; text: string };

export interface BlogPost {
  slug: string;
  title: string;
  deck: string;
  excerpt: string;
  category: string;
  date: string;
  author: {
    name: string;
    role: string;
    initials: string;
  };
  tags: string[];
  cover: {
    eyebrow: string;
    title: string;
    subtitle: string;
    badge?: string;
    file?: string;
  };
  stats: {
    label: string;
    value: string;
  }[];
  rating?: {
    score: string;
    outOf: string;
    label: string;
  };
  blocks: BlogBlock[];
}

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const posts: BlogPost[] = [
  {
    slug: "production-ready-drizzle-neon-checklist",
    title: "The Production-Ready Drizzle + Neon Checklist",
    deck:
      "drizzle-kit push gets you a working schema in four minutes. This is everything between that demo and a database layer you are willing to leave unattended at 2am.",
    excerpt:
      "A lazy client that survives next build, the right Neon driver for your traffic shape, a migration workflow with a paper trail, and the JOIN and index habits that keep p95 flat.",
    category: "Engineering",
    date: "2026-11-25",
    author: {
      name: "Axiom Engineering",
      role: "Developer tooling & security",
      initials: "AE",
    },
    tags: ["Drizzle ORM", "Neon", "Postgres", "Next.js", "Database"],
    cover: {
      eyebrow: "Database",
      title: "Drizzle + Neon",
      subtitle: "Hardened production checklist",
      badge: "hardened",
      file: "src/lib/db/index.ts",
    },
    stats: [
      { label: "Checkpoints", value: "12" },
      { label: "Queries per list view", value: "1" },
      { label: "Build-time connections", value: "0" },
    ],
    blocks: [
      {
        type: "paragraph",
        text:
          "Every Drizzle + Neon project starts the same way. You point `drizzle-kit push` at a database, get a working schema in under a minute, and ship a dashboard that reads and writes real rows. It feels finished. Then you deploy.",
      },
      {
        type: "paragraph",
        text:
          "The build fails because `DATABASE_URL` is not available during `next build`. A preview deployment quietly migrates the production branch. p95 climbs as every new serverless instance opens its own connections. A column rename turns into a silent `DROP COLUMN`, and the only record of it is in someone's terminal scrollback.",
      },
      {
        type: "paragraph",
        text:
          "None of these are Drizzle bugs. They are the difference between having a *schema* and running a *database operation*. What follows is the checklist we run before a Drizzle + Neon service is allowed to hold data we care about.",
      },
      {
        type: "table",
        caption: "The gap between a demo and a deployed product, in six rows.",
        headers: ["Symptom", "Root cause", "Fix"],
        rows: [
          ["`next build` fails on a missing env var", "Client constructed at import time", "Lazy `Proxy` client"],
          ["`too many connections` under load", "A pool per serverless instance", "HTTP driver or the `-pooler` host"],
          ["Production schema drift", "`push` applied changes with no record", "`generate` + reviewed `migrate`"],
          ["p95 collapses on a dashboard page", "N+1 queries in a `map`", "One join with `groupBy`"],
          ["A slow query after 10× data", "Sequential scan on a hot filter", "Composite index matching the `WHERE`"],
        ],
      },
      {
        type: "heading",
        level: 2,
        text: "1. Do not touch the database at import time",
      },
      {
        type: "paragraph",
        text:
          "`next build` imports every route module, and it can execute server code during static generation and route analysis. That build environment is not your runtime environment: preview builds may not have secrets, Docker layers are cached, and CI often runs without a database at all.",
      },
      {
        type: "paragraph",
        text:
          "So the standard module looks fine locally and breaks the moment it meets a build server:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "what not to do",
        code: `const sql = neon(process.env.DATABASE_URL!); // throws at import, at build time
export const db = drizzle(sql, { schema });`,
      },
      {
        type: "paragraph",
        text:
          "Two things can go wrong here. The obvious one is the non-null assertion: if the variable is missing, module evaluation throws and the build dies for a reason that has nothing to do with the code being wrong. The subtler one is that you have made *compiling* your app depend on *connecting* to a database. Those are different concerns and should fail at different times.",
      },
      {
        type: "paragraph",
        text:
          "A `Proxy` keeps every call site (`db.select(...)`, `db.insert(...)`) exactly as it is while deferring construction — and the env check — to the first real query:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "src/lib/db/index.ts",
        code: `import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type Database = NeonHttpDatabase<typeof schema>;

let client: Database | undefined;

function connect(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return drizzle(neon(url), { schema });
}

/**
 * Nothing connects at import time. The Proxy resolves the client on the
 * first property access, so \`next build\` never needs a database.
 */
export const db = new Proxy({} as Database, {
  get(_target, property) {
    const instance = (client ??= connect());
    const value = Reflect.get(instance, property);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});`,
      },
      {
        type: "callout",
        tone: "note",
        label: "Implementation detail",
        title: "A getter works too — until it doesn't",
        text:
          "`getDb()` is the honest version of this pattern, but it forces every helper, action and route to accept a client argument, and it makes a `db` import in a shared module awkward. The Proxy buys the same laziness with zero call-site churn. The one rule: never destructure it at module scope. `const { select } = db` triggers the getter immediately, which is exactly the import-time connection you were avoiding.",
      },
      {
        type: "paragraph",
        text:
          "This also fixes the most common Vercel failure mode: a build that needs `DATABASE_URL` only because something at module scope validated it. Builds should fail when the *code* is broken; connections should fail when a *request* needs one.",
      },
      {
        type: "heading",
        level: 2,
        text: "2. Choose the driver by traffic shape, not by tutorial",
      },
      {
        type: "paragraph",
        text:
          "Drizzle ships three ways to talk to Neon, and they fail differently under load. Pick deliberately once, because switching later touches every transaction in the codebase.",
      },
      {
        type: "table",
        headers: ["Import", "Transport", "Interactive transactions", "Use when"],
        rows: [
          [
            "`drizzle-orm/neon-http`",
            "HTTPS, one round trip per query or batch",
            "No — `db.batch` only",
            "Request/response APIs on serverless, spiky traffic, no session state",
          ],
          [
            "`drizzle-orm/neon-serverless`",
            "WebSocket `Pool`",
            "Yes",
            "Serverless code that genuinely needs `BEGIN … COMMIT` or row locks",
          ],
          [
            "`drizzle-orm/node-postgres`",
            "TCP `pg.Pool`",
            "Yes",
            "Long-lived Node servers and containers; point it at the `-pooler` host",
          ],
        ],
      },
      {
        type: "paragraph",
        text:
          "The arithmetic is what matters. A pool of 10 per instance sounds conservative until you have 200 concurrent function instances: that is **2,000 connections** aimed at a database whose default `max_connections` is often around 100. Neon's pooled endpoint puts PgBouncer in transaction mode in front of the compute and multiplexes those clients onto a handful of real backends. The `-pooler` suffix on the host is the whole configuration.",
      },
      {
        type: "paragraph",
        text:
          "Transaction pooling has a price: no session state. `SET`, `LISTEN`/`NOTIFY`, session-level advisory locks, temp tables, and named prepared statements can land on a different backend than the next statement in your request. If your code depends on any of those, use a direct (non-pooled) connection for that path, or move the logic into a single transaction.",
      },
      {
        type: "code",
        lang: "ts",
        filename: "src/lib/db/pool.ts",
        code: `import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

// ep-…-pooler.…neon.tech — PgBouncer in transaction mode
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5, // per instance, not per cluster
  connectionTimeoutMillis: 5_000, // fail fast instead of queueing forever
  idleTimeoutMillis: 10_000,
});

export const db = drizzle(pool, { schema });`,
      },
      {
        type: "paragraph",
        text:
          "`new Pool()` does not open a socket until the first query, so this can safely live at module scope — though wrapping it in the same lazy getter is harmless and keeps one pattern in the codebase. On the HTTP driver there is no pool to tune, which is precisely why it is the right default for stateless request handlers.",
      },
      {
        type: "paragraph",
        text:
          "The HTTP driver cannot do interactive transactions — you cannot read a result and branch before the next statement. What it can do is send a list of statements in one request, inside a single transaction:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "atomic writes without a session",
        code: `const [created, logged] = await db.batch([
  db.insert(secrets).values({ id, projectId, key, value, environment }).returning(),
  db.insert(activityLogs).values({ id: logId, projectId, action: "SECRET_CREATED" }),
]);`,
      },
      {
        type: "paragraph",
        text:
          "That is one round trip and one transaction. For most write paths it is all the atomicity you need, and it costs a fraction of what a WebSocket pool costs in connection pressure.",
      },
      {
        type: "heading",
        level: 2,
        text: "3. Push is for prototypes. Migrations are for production.",
      },
      {
        type: "paragraph",
        text:
          "`drizzle-kit push` diffs your TypeScript schema against the live database and applies the difference. It is excellent for the first hour of a project and genuinely dangerous afterwards, because it has no memory: there is no file to review, no ordering, no record of what ran, and no way to replay it on another environment. A dropped column looks exactly like a renamed one.",
      },
      {
        type: "paragraph",
        text:
          "Production uses the two-step flow: `generate` writes reviewable SQL, `migrate` applies it. Turn on the strict and verbose flags so generated migrations are explicit about what they touch:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "drizzle.config.ts",
        code: `import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  strict: true,
  verbose: true,
  dbCredentials: { url: process.env.DATABASE_URL! },
});`,
      },
      {
        type: "list",
        items: [
          "**Commit the whole `drizzle/` folder** — the `.sql` files, `meta/_journal.json`, and the snapshots. The journal is how Drizzle knows what has already run; delete it and you are back to diffing blind.",
          "**Review generated SQL in the pull request.** `generate` is a code generator, not an oracle. It is very good at `CREATE INDEX` and very literal about changes it cannot prove are safe.",
          "**Treat a rename as a migration, not a prompt.** Interactively, `generate` asks whether a column was renamed. In CI it cannot ask, so it emits drop-and-create. That is data loss that passes review if nobody looks.",
        ],
      },
      {
        type: "paragraph",
        text:
          "Guard the schema in CI so a model change cannot merge without its migration:",
      },
      {
        type: "code",
        lang: "bash",
        filename: ".github/workflows/db.yml",
        code: `npx drizzle-kit generate
if [ -n "$(git status --porcelain drizzle)" ]; then
  echo "schema.ts changed without a committed migration"
  exit 1
fi`,
      },
      {
        type: "paragraph",
        text:
          "Then apply migrations in their own deploy step — before the new revision takes traffic, never on app boot. Booting the app to migrate means N instances race the same DDL, and requests are served against a half-applied schema while it runs.",
      },
      {
        type: "callout",
        tone: "warning",
        label: "Gotcha",
        title: "Those `--> statement-breakpoint` lines are load-bearing",
        text:
          "Generated migrations separate statements with `--> statement-breakpoint`. The Neon HTTP driver cannot send multiple statements in a single call, so `migrate` uses those markers to split and apply them one at a time. Remove them by hand and the file still applies over a local TCP connection while failing in production.",
      },
      {
        type: "heading",
        level: 3,
        text: "Zero-downtime changes are shaped, not declared",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "**Expand:** add the new nullable column or table. Deploy code that writes to both old and new.",
          "**Backfill:** update in batches (`WHERE new_col IS NULL LIMIT 5000`), not one statement over millions of rows.",
          "**Switch reads:** deploy code that reads the new column. Keep writing both.",
          "**Contract:** drop the old column in a later release, after a rollback window.",
        ],
      },
      {
        type: "paragraph",
        text:
          "Two specifics that bite in practice. Adding a value to a Postgres enum is fine, but removing or reordering one is not — plan a new column and a backfill instead. And `CREATE INDEX CONCURRENTLY` cannot run inside a transaction, so it belongs in a `drizzle-kit generate --custom` migration that you apply outside the transactional path.",
      },
      {
        type: "heading",
        level: 2,
        text: "4. Query shape first, indexes second",
      },
      {
        type: "paragraph",
        text:
          "Almost every \"Drizzle is slow\" report we see is a loop. The classic version fetches a page of parents and then asks the database for each child count:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "N+1",
        code: `const projects = await db.select().from(projectsTable).where(eq(projectsTable.orgId, orgId));

const withCounts = await Promise.all(
  projects.map(async (project) => {
    const [row] = await db
      .select({ total: count() })
      .from(secrets)
      .where(eq(secrets.projectId, project.id));
    return { ...project, secrets: row.total };
  })
); // 1 + N round trips, N = page size`,
      },
      {
        type: "paragraph",
        text:
          "One join collapses it to a single query, and the planner can use the foreign-key index instead of running 25 tiny queries:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "one query, one round trip",
        code: `const rows = await db
  .select({
    id: projectsTable.id,
    name: projectsTable.name,
    secrets: count(secrets.id),
  })
  .from(projectsTable)
  .leftJoin(secrets, eq(secrets.projectId, projectsTable.id))
  .where(eq(projectsTable.orgId, orgId))
  .groupBy(projectsTable.id, projectsTable.name)
  .orderBy(desc(projectsTable.updatedAt));`,
      },
      {
        type: "callout",
        tone: "note",
        label: "Nuance",
        title: "Relational queries are not N+1 either",
        text:
          "`db.query.projects.findMany({ with: { secrets: true } })` issues a fixed number of statements — one per relation, batched by parent id — not one per row. But it is still not a `JOIN`: every child row crosses the wire and gets assembled in JavaScript. For a list view with counts, the aggregate is cheaper. For a detail page that needs the full child objects, the relational query is clearer and fast enough.",
      },
      {
        type: "paragraph",
        text:
          "Indexes are the second lever, not the first. A composite index helps when its leading columns match the equality predicates in your `WHERE`, in order:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "src/lib/db/schema.ts",
        code: `export const secrets = pgTable(
  "secrets",
  { /* columns */ },
  (table) => [
    uniqueIndex("secrets_project_key_env_idx").on(
      table.projectId,
      table.key,
      table.environment
    ),
    // equality columns first, then the column you sort or range-scan
    index("secrets_project_env_updated_idx").on(
      table.projectId,
      table.environment,
      table.updatedAt
    ),
  ]
);`,
      },
      {
        type: "paragraph",
        text:
          "`(project_id, environment)` and `(environment, project_id)` are different indexes to the planner even though they contain the same columns. If your hot query filters on both and sorts by a third, that third column belongs at the end — not in the middle, where it would break the range scan.",
      },
      {
        type: "paragraph",
        text:
          "Then verify instead of guessing. `EXPLAIN` costs one query and settles the argument:",
      },
      {
        type: "code",
        lang: "ts",
        filename: "scripts/explain.ts",
        code: `const plan = await db.execute(sql\`
  explain (analyze, buffers, format text)
  select id, key from secrets
  where project_id = \${projectId} and environment = \${environment}
  order by updated_at desc
  limit 50
\`);

console.log(plan.rows.map((row) => row["QUERY PLAN"]).join("\\n"));`,
      },
      {
        type: "list",
        items: [
          "A **`Seq Scan`** on a table you expected to be indexed — the index is not usable for that predicate order.",
          "An **estimated row count** that is orders of magnitude off from the actual — stale statistics; run `ANALYZE`.",
          "A **nested loop** whose inner side executes hundreds of times — that is the N+1 the planner kept for you.",
          "**Buffers read** in the thousands for a 50-row response — you are scanning, not seeking.",
        ],
      },
      {
        type: "paragraph",
        text:
          "Two habits that beat any index: select only the columns you render, and paginate by keyset (`where(lt(secrets.updatedAt, cursor))`) rather than `OFFSET`. Postgres still walks the rows an offset skips, so page 200 gets slower every month while page 1 stays fast.",
      },
      {
        type: "heading",
        level: 2,
        text: "5. The failure modes nobody puts in the tutorial",
      },
      {
        type: "list",
        items: [
          "**Timeouts, explicitly.** Set `statement_timeout` on the role (or `SET LOCAL statement_timeout` inside a transaction) and keep `connectionTimeoutMillis` low. A request that queues for 30 seconds for a connection is worse than one that fails in two.",
          "**Retry only what is retryable.** `40001` (serialization failure) and `40P01` (deadlock) are safe to retry with exponential backoff and jitter. `53300` (too many connections) means back off hard. A unique violation is not a transient error, and a non-idempotent write retried blindly is a duplicate row.",
          "**Map Postgres codes to HTTP, and never echo `error.detail`.** `23505` becomes a 409, `23503` a 409 or 400. The `detail` string can contain the offending value — which, in a secrets manager, is the one thing that must never reach a response body or a log line.",
          "**Log durations and hashes, not values.** `logger: true` is great in development; in production it prints parameters. Query text plus duration plus a request id is enough to debug, and it does not leak the row.",
          "**Migrations are a deploy step, not a boot step.** Run `drizzle-kit migrate` in its own job, then roll out the app. Give the health check a one-second `select 1` and debounce it so it does not become your load test.",
          "**Preview environments get their own branch.** Neon branching gives every pull request an isolated copy to migrate against. Run the migration on the branch first — that is the cheapest rehearsal you will ever get.",
        ],
      },
      {
        type: "heading",
        level: 2,
        text: "The checklist",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "The database module exports a lazy client; importing it opens nothing.",
          "No `process.env.DATABASE_URL!` at module scope anywhere else in the app.",
          "One driver chosen on purpose: HTTP unless you need interactive transactions.",
          "Pools capped small per instance; TCP connections go to the `-pooler` host.",
          "`drizzle-kit push` never runs against staging or production.",
          "`drizzle/` is committed in full, including `meta/`.",
          "CI fails when `schema.ts` and the migration folder disagree.",
          "Migrations run as their own deploy step, before the new revision serves traffic.",
          "Hot list endpoints are one join or one aggregate, not a loop.",
          "Composite indexes match the equality columns in the `WHERE`, in order.",
          "`statement_timeout` and `connectionTimeoutMillis` are set; retries are limited to retryable codes.",
          "Query duration and error codes are instrumented; no values are logged.",
        ],
      },
      {
        type: "paragraph",
        text:
          "None of this is exotic. It is a dozen small decisions, most of which take one line of code and are nearly free if you make them on day one — and expensive to retrofit once there is real data and real traffic. The demo-to-production gap is rarely about features. It is about whether the boring parts were designed or defaulted into.",
      },
      {
        type: "callout",
        tone: "note",
        label: "One more",
        title: "`DATABASE_URL` is a secret too",
        text:
          "The connection string you just hardened is still a credential. It should be rotated, scoped to one branch, and never sitting in a plaintext `.env` on a laptop or in a Slack message. That is the problem Axiom exists to solve — for humans and for the agents you hand it to.",
      },
    ],
  },
  {
    slug: "vs-code-1-148-agent-workflow-review",
    title: "VS Code 1.148 Review: Agents That Keep Working While You Don't",
    deck:
      "Chat start times are back within 5% of the old harness, remote environments finally get a real management surface, and agents can spin up their own Dev Containers. Here is what actually matters in 1.148.",
    excerpt:
      "A focused, agent-centric release: a 30% faster chat start, a keep-awake setting that solves a very real annoyance, a redesigned Remote Environments editor, and experimental Dev Container handoff for risky agent experiments.",
    category: "Release Review",
    date: "2026-11-25",
    author: {
      name: "Axiom Engineering",
      role: "Developer tooling & security",
      initials: "AE",
    },
    tags: ["VS Code", "AI agents", "Remote development", "Developer tools"],
    cover: {
      eyebrow: "VS Code",
      title: "1.148",
      subtitle: "Agent workflow release",
      badge: "stable",
    },
    stats: [
      { label: "Faster chat start", value: "+30%" },
      { label: "Smaller Rust CLI", value: "−40%" },
      { label: "Review score", value: "8.5/10" },
    ],
    rating: { score: "8.5", outOf: "10", label: "Excellent" },
    blocks: [
      {
        type: "paragraph",
        text:
          "The theme of VS Code 1.148 is simple: **keep agent work moving, even when you step away.** This is a release focused squarely on the agentic workflow — the Agent Host, remote environments, and the long-running tasks you kick off and walk away from. There are also some genuinely nice quality-of-life improvements for the editor and integrated browser. Here is the rundown.",
      },
      { type: "heading", level: 2, text: "The headline: chat performance is finally fixed (mostly)" },
      {
        type: "paragraph",
        text:
          "If you have been using the Agent Host harness, you know the pain: chat responses took noticeably longer to *start* than they did with the old harness. The VS Code team acknowledges this was “a recurring topic of discussion” — which is a polite way of saying everyone complained about it.",
      },
      {
        type: "paragraph",
        text:
          "Version 1.148 delivers an average **30% faster response start time** versus the previous Stable release. More importantly, chat start times are now within roughly **5% of the old harness**. That is a big deal. The transition to the Agent Host was clearly the right architectural move, but the performance regression was a real cost. This release largely closes that gap, and they have committed to further improvements.",
      },
      { type: "heading", level: 2, text: "Keep agents going (preview)" },
      {
        type: "callout",
        tone: "setting",
        label: "Setting",
        settings: [{ key: "sessions.keepAwakeWhileWorking" }],
      },
      {
        type: "paragraph",
        text:
          "This is the feature that solves a quietly infuriating problem: your machine going to sleep mid-task and stalling unattended agent work. Now a supported Agent Host can keep its machine awake during active turns — *even after you close the window* — and release the hold shortly after work ends.",
      },
      { type: "paragraph", text: "Three modes:" },
      {
        type: "list",
        items: [
          "`whenPluggedIn` (default): prevents idle sleep while plugged in",
          "`always`: prevents sleep even on battery",
          "`never`: allows idle sleep",
        ],
      },
      {
        type: "paragraph",
        text:
          "The default is sensible. `always` is there for people who know what they are doing (and accept the battery drain). This is exactly the kind of feature that should exist and should be configurable — and it is.",
      },
      { type: "heading", level: 2, text: "Remote agents get real attention" },
      { type: "paragraph", text: "This is where the release gets meaty." },
      { type: "heading", level: 3, text: "Redesigned Remote Environments editor" },
      {
        type: "paragraph",
        text:
          "The Remote Environments editor now shows a proper table with **status, last activity, and operating system** for each environment. Connect and New Session stay on each row; everything else moves into More Actions. You can filter and group by type or status.",
      },
      {
        type: "paragraph",
        text:
          "If you juggle SSH hosts, WSL distributions, Dev Containers, Dev Tunnels, and GitHub Environments, this is a welcome upgrade from whatever the previous view was. Seeing connection status at a glance is table stakes, and it is good to see it finally done properly.",
      },
      { type: "heading", level: 3, text: "Troubleshoot remote connections" },
      {
        type: "paragraph",
        text:
          "Connection failures are the worst kind of debugging: is it your config, the network, or the remote machine? The new **Troubleshoot** action (available from the failure notification or More Actions) opens a page explaining what went wrong and offering concrete fixes — retry, open SSH config, restart WSL — plus a shareable diagnostic report.",
      },
      {
        type: "paragraph",
        text:
          "This is one of those features you do not appreciate until the first time a connection mysteriously fails at 11pm. Good addition.",
      },
      { type: "heading", level: 3, text: "Worktree cleanup on remote hosts" },
      {
        type: "paragraph",
        text:
          "Disk space on remote hosts is a real constraint, and inactive agent worktrees pile up. Cleanup now covers connected remote Agent Hosts, with rows and confirmations identifying the owning host so identical paths on different machines stay distinct. It is also now accessible from the **Chat view** or **Command Palette** (`Chat: Open Worktree Cleanup`), not just the Agents window.",
      },
      {
        type: "paragraph",
        text: "Disconnected or unsupported hosts are excluded — a sensible safety constraint.",
      },
      {
        type: "heading",
        level: 3,
        text: "Create Dev Containers for agent sessions (experimental)",
      },
      {
        type: "callout",
        tone: "setting",
        label: "Settings",
        settings: [
          { key: "chat.agentHost.devContainer.environments.enabled" },
          { key: "chat.agentHost.devContainer.handoff.enabled" },
        ],
      },
      {
        type: "paragraph",
        text:
          "This is the most interesting experimental feature in the release. You can now spin up an **isolated Ubuntu Dev Container with an Agent Host inside** — no Dev Container config required — on your local machine or a connected SSH host, WSL distribution, or Dev Tunnel with Docker.",
      },
      {
        type: "paragraph",
        text:
          "The `handoff` setting is the clever part: an agent can create a Dev Container *from an existing session* when you ask it to try something in isolation, continue the task in a new session inside the container, and report back when done. That is a genuinely useful pattern for risky experiments — “try the latest Python in a sandbox and tell me if it breaks.”",
      },
      { type: "heading", level: 3, text: "Sandbox profiles (experimental)" },
      {
        type: "callout",
        tone: "setting",
        label: "Setting",
        settings: [{ key: "chat.agent.sandbox.profiles.enabled" }],
      },
      {
        type: "paragraph",
        text:
          "Different remote hosts deserve different sandbox rules — open network on a build server, locked down on a shared machine. Sandbox profiles let you save named sets of sandbox settings and assign one per remote. The assignment is stored *on the remote*, so every device connecting to it uses the same profile. Organization policies still apply, and the remote needs an up-to-date VS Code Server.",
      },
      {
        type: "paragraph",
        text:
          "This is a small feature with good design instincts: per-host configuration that follows the host, not the client.",
      },
      { type: "heading", level: 2, text: "Editor experience" },
      { type: "heading", level: 3, text: "New-tab button (experimental)" },
      {
        type: "callout",
        tone: "setting",
        label: "Setting",
        settings: [{ key: "workbench.editor.newTabButton" }],
      },
      {
        type: "paragraph",
        text:
          "A `+` button in the tab bar that opens a menu: untitled text file, Markdown document, chat editor, or integrated browser tab. It **remembers your last choice**, so clicking `+` again creates the same kind of tab. Small touch, genuinely convenient.",
      },
      { type: "heading", level: 3, text: "Redesigned empty editor actions (experimental)" },
      {
        type: "callout",
        tone: "setting",
        label: "Setting",
        settings: [{ key: "workbench.editor.experimental.emptyEditorHintActions" }],
      },
      {
        type: "paragraph",
        text:
          "The clickable hint links on line 1 of new untitled files are moving to a **centered action list below line 1**. The rationale is solid: fewer accidental clicks when you click into a new file to start typing. The list dismisses when you start typing, and only replaces the classic hint when `workbench.editor.empty.hint` is set to `text` (the default).",
      },
      { type: "heading", level: 3, text: "Rust-based WebAssembly diff algorithm" },
      {
        type: "callout",
        tone: "setting",
        label: "Setting",
        settings: [{ key: "diffEditor.diffAlgorithm", note: "Try `advanced-wasm`" }],
      },
      {
        type: "paragraph",
        text:
          "An experimental Rust-based diff algorithm compiled to WebAssembly (`@vscode/diff`). Early measurements show **more than 2× faster median diff computation** and noticeably fewer slow-tail timeouts. You will not notice it on one small file, but it should matter when reviewing multiple heavily modified files in the multi-file diff editor. Set `diffEditor.diffAlgorithm` to `advanced-wasm` to try it.",
      },
      { type: "heading", level: 3, text: "Floating comment control (experimental)" },
      {
        type: "paragraph",
        text:
          "Comments currently appear inline with code, pushing it apart. The floating control sits alongside the code instead, stays in line order, and can be resized, expanded, and collapsed. If you review a lot of code with threaded comments, this should be a readability win.",
      },
      { type: "heading", level: 2, text: "Integrated browser" },
      { type: "paragraph", text: "Two solid additions:" },
      {
        type: "list",
        items: [
          "**Default user agent** (`workbench.browser.userAgent`): set it per workspace to test how your site responds to a particular UA without affecting other projects.",
          "**HTTP Basic authentication sign-in**: you can now sign in to sites using HTTP Basic auth in the integrated browser.",
        ],
      },
      { type: "heading", level: 2, text: "Terminal: password prompts in chat" },
      {
        type: "callout",
        tone: "setting",
        label: "Setting",
        settings: [{ key: "chat.agentHost.copilot.shellAuthentication.enabled" }],
      },
      {
        type: "paragraph",
        text:
          "Previously, commands needing a password (`sudo`, `ssh`, `git`) failed in Copilot harness sessions because the agent runs commands without an interactive terminal. Now the prompt appears **as a question in chat**, and your answer goes only to that program — **not to the model**. Prompts nobody can answer (for example, in Autopilot) are canceled.",
      },
      {
        type: "paragraph",
        text:
          "This is a well-designed feature: it unblocks real workflows while being explicit about the privacy boundary. The masked password field and the “not sent to the model” note are exactly the right UI choices.",
      },
      { type: "heading", level: 2, text: "Extension authoring: Agent Host Protocol 1.1.0" },
      {
        type: "paragraph",
        text:
          "The Agent Host Protocol hits 1.1.0 with TCP port forwarding, windowing mechanics for traffic control, moving chats between sessions, per-chat harness selection, SEP-2640 Skills over MCP support, partial reads, and HTTPS interoperability. There is also a blog post on the protocol and agent architecture. If you are integrating or hosting the agent system in your own tools, this is worth a read.",
      },
      { type: "heading", level: 2, text: "Engineering: CLI is 40% smaller" },
      {
        type: "paragraph",
        text:
          "The Rust-based VS Code CLI is about **40% smaller** (slight platform variation). It is used to bootstrap Remote SSH, some WSL connections, and remote agent hosts — so expect faster connections and lower resource usage. A nice quiet win.",
      },
      { type: "heading", level: 2, text: "Deprecations" },
      { type: "paragraph", text: "There are no new deprecations in 1.148." },
      {
        type: "callout",
        tone: "warning",
        label: "Upcoming",
        title: "The Local harness is retiring",
        text:
          "The **Local harness** is deprecated and will be removed in **February 2027**. If you are still on it, start planning the migration to the Agent Host now.",
      },
      { type: "heading", level: 2, text: "Verdict" },
      {
        type: "paragraph",
        text:
          "VS Code 1.148 is a focused, agent-centric release that addresses real friction points rather than chasing shiny new features. The chat performance fix is the headline for daily users, but the remote environment work — the redesigned editor, troubleshooting page, remote worktree cleanup, and the experimental Dev Container creation with handoff — is what makes this release feel substantial. The `keepAwakeWhileWorking` feature is a small setting that solves a very real annoyance.",
      },
      {
        type: "paragraph",
        text:
          "The experimental features (sandbox profiles, Dev Container handoff, the WASM diff algorithm, floating comments) are all worth enabling if you are on Insiders or comfortable with preview settings. The WASM diff algorithm in particular sounds like it could become a default sooner rather than later.",
      },
      {
        type: "paragraph",
        text:
          "The one thing to keep on your radar: **the Local harness deprecation clock is now ticking.** February 2027 will be here before you know it.",
      },
      {
        type: "rating",
        score: "8.5",
        outOf: "10",
        label: "Excellent",
        text:
          "A strong, pragmatic release that makes the agent workflow meaningfully better without overreaching.",
      },
    ],
  },
  {
    slug: "free-llm-routers-2026-omniroute-freellm-unorouter",
    title: "OmniRoute, FreeLLM, and UnoRouter: The Best Free LLM Token Providers and Routers in 2026",
    deck:
      "Three routers, three very different bets on how to get frontier inference for free. Here is how each one sources tokens, what it costs you in setup, and where the fine print bites.",
    excerpt:
      "A field guide to the free-token router ecosystem: OmniRoute's massive provider catalog and 3-tier fallback, the two FreeLLM projects (a zero-key Python client and a self-hosted Node router), and UnoRouter's single-key cloud proxy with 130+ free models.",
    category: "Tooling Guide",
    date: "2026-11-25",
    author: {
      name: "Axiom Engineering",
      role: "Developer tooling & security",
      initials: "AE",
    },
    tags: ["LLM routers", "Free API access", "OmniRoute", "FreeLLM", "UnoRouter"],
    cover: {
      eyebrow: "AI routers",
      title: "Free tokens",
      subtitle: "OmniRoute · FreeLLM · UnoRouter",
      badge: "2026",
    },
    stats: [
      { label: "OmniRoute providers", value: "237–394" },
      { label: "Free-forever providers", value: "11" },
      { label: "Est. free tokens / month", value: "1.62B" },
      { label: "UnoRouter free models", value: "130+" },
    ],
    blocks: [
      {
        type: "paragraph",
        text:
          "The demand for free LLM API access has exploded, but managing multiple provider accounts, API keys, and rate limits is a headache. Developers and AI enthusiasts now face a fragmented landscape where Google, Groq, Mistral, and dozens of others offer free tiers, each with its own dashboard and authentication quirks. This is where **OmniRoute**, **FreeLLM**, and **UnoRouter** step in.",
      },
      {
        type: "paragraph",
        text:
          "These tools act as unified gateways, aggregating free model tokens from multiple providers into a single OpenAI-compatible endpoint. Whether you are a coder looking for cheap Claude access or a hobbyist wanting to experiment with GPT-4 class models without a bill, these routers promise to simplify the chaos. This guide breaks down what each platform offers, how it handles **free model tokens**, and which one fits your workflow.",
      },
      { type: "heading", level: 2, text: "What are free model token providers and routers?" },
      {
        type: "paragraph",
        text:
          "Before diving into the specific tools, it is crucial to understand the architecture. A **free model token provider** is typically an upstream service (like Google AI Studio, Groq, or OpenRouter) that offers a quota of free inference. A **router** is a middleware layer that sits on your machine or in the cloud.",
      },
      {
        type: "paragraph",
        text:
          "It stores your various API keys, tracks your usage to ensure you do not exceed free quotas, and provides **automatic failover**. If one provider hits a rate limit (HTTP 429), the router seamlessly switches to another provider that serves the same model, ensuring your application or coding session does not crash.",
      },
      { type: "heading", level: 2, text: "OmniRoute: the heavyweight aggregator" },
      {
        type: "paragraph",
        text:
          "**OmniRoute** positions itself as a comprehensive AI gateway designed for developers who want to maximize free tiers and subscription quotas. It is particularly popular among users of CLI coding tools like Claude Code, Cursor, and Cline.",
      },
      { type: "heading", level: 3, text: "Key features and free token strategy" },
      {
        type: "paragraph",
        text:
          "OmniRoute boasts an impressive catalog of **237 to 394 providers** (depending on the version), with a significant portion being free. Its primary value proposition is the “Smart 3-Tier Fallback” system:",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Your paid subscriptions, like ChatGPT Plus or Claude Pro",
          "Cheap API models as a middle layer",
          "**Free providers** like iFlow, Qwen, or Kiro as the last resort",
        ],
      },
      {
        type: "paragraph",
        text:
          "For free token hunters, OmniRoute catalogs **11 free-forever providers**. Notably, it aggregates third-party free tiers that can amount to an estimated **1.62 billion tokens per month** across connected accounts.",
      },
      {
        type: "callout",
        tone: "warning",
        label: "Check the fine print",
        title: "Not every free tier allows third-party clients",
        text:
          "Some providers integrated into OmniRoute (like Kiro) have terms of service that may restrict third-party client usage. Recent versions mark these with a `tos: avoid` warning. Verify the terms for any provider you connect before you route production traffic through it.",
      },
      { type: "heading", level: 3, text: "Setup and compatibility" },
      {
        type: "paragraph",
        text:
          "It is a Node.js-based application. You install it globally and access a local dashboard at `http://localhost:20128`. It excels at **format translation**, seamlessly converting between OpenAI, Claude, and Gemini API formats, which makes it a favorite for users who want to use their free Gemini or Claude web sessions within coding IDEs.",
      },
      { type: "heading", level: 2, text: "FreeLLM: the lightweight Python and Node.js contender" },
      {
        type: "paragraph",
        text:
          "The name “FreeLLM” actually refers to two distinct but conceptually similar projects in the ecosystem: a lightweight Python library and a self-hosted Node.js router.",
      },
      { type: "heading", level: 3, text: "The Python client (`freellm` on PyPI)" },
      {
        type: "paragraph",
        text:
          "If you want the absolute simplest way to get free tokens without any keys, the `freellm` Python package is a standout. It requires **zero setup, no API keys, and no registration**. It works by communicating directly with public web interfaces of top-tier models like GPT-4.1 Nano, DeepSeek, Gemini Flash Lite, and Claude 3 Haiku.",
      },
      {
        type: "callout",
        tone: "note",
        label: "One-liner",
        title: "FreeLLM().ask(\"Hello\")",
        text:
          "Perfect for quick scripts, prototyping, or students who just need a single call to get a response from a frontier model. It includes optional conversation memory and streaming, though it relies on the stability of public endpoints rather than official APIs.",
      },
      { type: "heading", level: 3, text: "The self-hosted router (`freellm` on npm)" },
      {
        type: "paragraph",
        text:
          "For a more robust setup, the FreeLLM npm package offers a self-hosted router that aggregates **15+ free LLM providers**. It requires you to input your own API keys (for example from Google AI Studio, Groq, or Cerebras) but then unifies them behind one endpoint.",
      },
      {
        type: "paragraph",
        text:
          "**Key advantage:** it features smart routing and automatic failover. If you have a Groq key and a Google key, FreeLLM will route requests to the fastest healthy provider. It also tracks rate limits in memory to ensure you stay within the free-tier caps (such as requests per minute), preventing temporary bans. Unlike cloud-based routers, all data and keys are stored locally in `~/.freellm/`.",
      },
      { type: "heading", level: 2, text: "UnoRouter: the cloud-based OpenAI proxy" },
      {
        type: "paragraph",
        text:
          "**UnoRouter** is a hosted service (with an open-source core) that provides an OpenAI-compatible endpoint to access over 200 models, including a massive collection of free ones.",
      },
      { type: "heading", level: 3, text: "How it handles free tokens" },
      {
        type: "paragraph",
        text:
          "UnoRouter aggregates **130+ free models** from about 50 upstream providers. The key distinction is that you do not need to manage dozens of individual API keys. You sign up for UnoRouter, create a single token, and point your client to `https://api.unorouter.com/v1`.",
      },
      {
        type: "paragraph",
        text:
          "Models with a `:free` suffix (for example `gpt-oss-120b:free`) cost **$0**. UnoRouter is transparent about the limitation, though: free models run on shared pools with a light per-model rate limit.",
      },
      {
        type: "callout",
        tone: "warning",
        label: "Rate limit",
        title: "About 1 request per minute, per free model",
        text:
          "The shared-pool limit exists to stop a single user from draining the free quota. For higher throughput you need to switch to a paid model or rotate between different free models.",
      },
      { type: "heading", level: 3, text: "Integration and MCP support" },
      {
        type: "paragraph",
        text:
          "UnoRouter is highly compatible with modern AI tooling. It provides an **MCP (Model Context Protocol) server**, allowing Claude Desktop or Cursor to directly query its free model catalog and run chats using free tokens. It also ships specific documentation for integrating with SillyTavern, JanitorAI, and Claude Code.",
      },
      { type: "heading", level: 2, text: "Comparison: which router should you choose?" },
      {
        type: "table",
        caption: "Free-token routers compared as of late 2026.",
        headers: ["Feature", "OmniRoute", "FreeLLM (Python)", "FreeLLM (Node)", "UnoRouter"],
        rows: [
          [
            "**Best for**",
            "Power users & CLI coders",
            "Quick scripts & prototyping",
            "Self-hosted privacy & control",
            "Cloud convenience & MCP",
          ],
          [
            "**Free token source**",
            "90+ providers, including web sessions",
            "Public web endpoints, no keys",
            "Your own provider keys",
            "Aggregated shared pool",
          ],
          [
            "**Setup complexity**",
            "Moderate (Node.js)",
            "Minimal (`pip install`)",
            "Moderate (Node.js / Docker)",
            "Low (sign up & get a key)",
          ],
          [
            "**Key advantage**",
            "Format translation & huge provider list",
            "Zero configuration",
            "Local key storage & rate tracking",
            "Single key for 130+ models",
          ],
          [
            "**Risk / caveat**",
            "Some providers may violate ToS",
            "Relies on public endpoint stability",
            "Requires managing upstream keys",
            "Strict limits on free models",
          ],
        ],
      },
      { type: "heading", level: 2, text: "Final verdict" },
      {
        type: "list",
        items: [
          "**OmniRoute** — if you use Cursor or Claude Code and want your existing subscriptions alongside free fallbacks, it is the most feature-rich choice. Verify the terms of service for each free provider you connect.",
          "**FreeLLM (Python)** — if you need free inference in a Python script without signing up for anything, the PyPI package is unmatched for simplicity.",
          "**FreeLLM (Node router)** — if you want a stable, self-hosted setup that respects your privacy and uses your own legitimate free-tier keys, this is the safest long-term option.",
          "**UnoRouter** — if you prefer a managed cloud solution and want 130+ free models behind one API key (especially for MCP or SillyTavern), onboarding is the easiest, provided the per-model rate limit works for you.",
        ],
      },
      {
        type: "paragraph",
        text:
          "By leveraging these routers, you can significantly extend your free token budget and keep your AI workflows running smoothly without reaching for your wallet. One caution that applies to all three: a router multiplies the places your upstream keys live, so treat each provider credential as a secret with its own scope, expiry, and audit trail.",
      },
    ],
  },
];

export function getAllPosts(): BlogPost[] {
  return [...posts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function slugifyHeading(text: string): string {
  return stripInlineMarkup(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getTableOfContents(blocks: BlogBlock[]): BlogTocItem[] {
  return blocks
    .filter((block): block is Extract<BlogBlock, { type: "heading" }> => block.type === "heading")
    .map((block) => ({
      id: slugifyHeading(block.text),
      text: stripInlineMarkup(block.text),
      level: block.level,
    }));
}

export function formatPostDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

function blockToText(block: BlogBlock): string {
  switch (block.type) {
    case "paragraph":
    case "heading":
      return stripInlineMarkup(block.text);
    case "list":
      return block.items.map(stripInlineMarkup).join(" ");
    case "table":
      return [block.caption ?? "", ...block.headers, ...block.rows.flat()]
        .map(stripInlineMarkup)
        .join(" ");
    case "code":
      return [block.filename ?? "", block.caption ?? "", block.code].join(" ");
    case "callout":
      return [
        block.title ? stripInlineMarkup(block.title) : "",
        block.text ? stripInlineMarkup(block.text) : "",
        block.label ?? "",
        ...(block.items ?? []).map(stripInlineMarkup),
        ...(block.settings ?? []).map((setting) => `${setting.key} ${setting.note ?? ""}`),
      ].join(" ");
    case "rating":
      return stripInlineMarkup(block.text);
    default:
      return "";
  }
}

export function estimateReadingTime(blocks: BlogBlock[], wordsPerMinute = 220): number {
  const words = blocks
    .map(blockToText)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export function getPostReadingTime(post: BlogPost): number {
  return estimateReadingTime(post.blocks);
}
