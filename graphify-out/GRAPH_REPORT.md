# Graph Report - axioms  (2026-12-15)

## Corpus Check
- 133 files · ~75,007 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 905 nodes · 1871 edges · 107 communities (60 shown, 47 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3afe9d7e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- projects.ts
- [slug]/page.tsx
- schema.ts
- cn
- secrets/page.tsx
- team/page.tsx
- db/index.ts
- compilerOptions
- proxy/route.ts
- rbac.ts
- command-palette.tsx
- utils.ts
- components.json
- authorize
- errors.ts
- devDependencies
- agents/[agentId]/route.ts
- header.tsx
- scripts
- [secretId]/route.ts
- menubar.tsx
- package.json
- agents/route.ts
- context-menu.tsx
- dependencies
- getCurrentUser
- navigation-menu.tsx
- rbac.test.ts
- What You Must Do When Invoked
- app/layout.tsx
- badge.tsx
- version-rollback.test.ts
- diff.test.ts
- @clerk/nextjs
- clsx
- dotenv
- drizzle-orm
- eslint
- eslint.config.mjs
- lucide-react
- @neondatabase/serverless
- next
- next.config.ts
- next-themes
- @radix-ui/react-alert-dialog
- @radix-ui/react-avatar
- @radix-ui/react-checkbox
- @radix-ui/react-collapsible
- @radix-ui/react-context-menu
- @radix-ui/react-dialog
- @radix-ui/react-label
- @radix-ui/react-menubar
- @radix-ui/react-navigation-menu
- @radix-ui/react-popover
- @radix-ui/react-progress
- @radix-ui/react-scroll-area
- @radix-ui/react-select
- @radix-ui/react-separator
- @radix-ui/react-slot
- @radix-ui/react-switch
- @radix-ui/react-tabs
- @radix-ui/react-tooltip
- react-dom
- sonner
- zod
- drizzle-kit
- tailwindcss
- @testing-library/react
- @types/node
- @types/react
- @types/react-dom
- typescript
- agent-actions.ts
- reset/route.ts
- encryptData
- Axiom — Secrets Management for AI Agents
- Security Documentation — Axiom
- graphify reference: extra exports and benchmark
- Implementation Plan.
- settings/route.ts
- graphify reference: query, path, explain
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- proxy.ts
- CLAUDE.md
- .claude/CLAUDE.md
- extraction-spec.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 74 edges
2. `getCurrentUser()` - 59 edges
3. `authorize()` - 46 edges
4. `checkProjectAccess()` - 30 edges
5. `db` - 25 edges
6. `logActivity()` - 22 edges
7. `createErrorResponse()` - 21 edges
8. `withErrorHandling()` - 21 edges
9. `validateRequestBody()` - 20 edges
10. `createSuccessResponse()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `ReadingProgress()` --references--> `react`  [EXTRACTED]
  src/components/blog/reading-progress.tsx → package.json
- `SharePost()` --references--> `react`  [EXTRACTED]
  src/components/blog/share-post.tsx → package.json
- `TableOfContents()` --references--> `react`  [EXTRACTED]
  src/components/blog/table-of-contents.tsx → package.json
- `ActivityPage()` --references--> `react`  [EXTRACTED]
  src/app/dashboard/activity/page.tsx → package.json
- `AgentsPage()` --references--> `react`  [EXTRACTED]
  src/app/dashboard/agents/page.tsx → package.json

## Import Cycles
- None detected.

## Communities (107 total, 47 thin omitted)

### Community 0 - "projects.ts"
Cohesion: 0.07
Nodes (31): ACTIVITY_ACTIONS, AgentHarnessBaseSchema, AgentStatus, CreateProjectSchema, CreateSecretSchema, Environment, exportActivityLogs(), ExportActivityLogsSchema (+23 more)

### Community 1 - "[slug]/page.tsx"
Cohesion: 0.08
Nodes (37): BlogIndexPage(), metadata, BlogPostPage(), generateMetadata(), generateStaticParams(), PageProps, BlogCard(), InlineText() (+29 more)

### Community 2 - "schema.ts"
Cohesion: 0.07
Nodes (26): ACTIVITY_ACTIONS, ActivityAction, ActivityLogRow, AGENT_TYPES, AgentHarnessRow, agentStatusEnum, AgentType, MemberRole (+18 more)

### Community 3 - "cn"
Cohesion: 0.08
Nodes (28): react, react, ActivityPage(), AgentsPage(), DiffPage(), SecretsPage(), SettingsPage(), TeamPage() (+20 more)

### Community 4 - "secrets/page.tsx"
Cohesion: 0.13
Nodes (29): agentTypes, mockAgents, modelProviders, terminalOutput, categories, categoryIcons, environments, mockSecrets (+21 more)

### Community 5 - "team/page.tsx"
Cohesion: 0.12
Nodes (29): actionColors, actionIcons, actions, environments, mockLogs, environments, mockDiffs, environments (+21 more)

### Community 6 - "db/index.ts"
Cohesion: 0.14
Nodes (18): ExtendTTLSchema, POST, POST, TriggerKillSwitchSchema, checkProjectAccess(), PATCH, UpdateStatusSchema, VALID_AGENT_STATUSES (+10 more)

### Community 7 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 8 - "proxy/route.ts"
Cohesion: 0.11
Nodes (25): checkRateLimit(), getClientIp(), getSecretsForAgent(), injectSecretsIntoPayload(), isHostAllowed(), logProxyActivity(), POST(), PROXY_CONFIG (+17 more)

### Community 9 - "rbac.ts"
Cohesion: 0.09
Nodes (22): checkProjectAccess(), DELETE, GET, PATCH, UpdateProjectSchema, checkProjectAccess(), DELETE, GET (+14 more)

### Community 10 - "command-palette.tsx"
Cohesion: 0.11
Nodes (22): actionCommands, CommandItem, CommandPaletteContent(), navigationCommands, ScoredCommand, Command, CommandDialogProps, CommandEmpty (+14 more)

### Community 11 - "utils.ts"
Cohesion: 0.13
Nodes (19): DashboardPage(), quickActions, recentActivity, stats, features, pricingTiers, navigation, navLinks (+11 more)

### Community 12 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 13 - "authorize"
Cohesion: 0.11
Nodes (21): checkProjectAccess(), checkProjectAccess(), checkProjectAccess(), CreateSecretSchema, GET, ListSecretsQuerySchema, POST, VALID_CATEGORIES (+13 more)

### Community 14 - "errors.ts"
Cohesion: 0.10
Nodes (27): ACTIVITY_ACTIONS, checkProjectAccess(), ExportActivityQuerySchema, GET, ListActivityQuerySchema, POST, VALID_ENVIRONMENTS, GET (+19 more)

### Community 15 - "devDependencies"
Cohesion: 0.13
Nodes (15): eslint-config-next, jsdom, devDependencies, eslint-config-next, jsdom, @playwright/test, @tailwindcss/turbopack, @testing-library/jest-dom (+7 more)

### Community 16 - "agents/[agentId]/route.ts"
Cohesion: 0.13
Nodes (14): checkProjectAccess(), DELETE, ExtendTTLSchema, GET, PATCH, POST, RotateTokenSchema, TriggerKillSwitchSchema (+6 more)

### Community 17 - "header.tsx"
Cohesion: 0.17
Nodes (13): CommandPaletteTrigger(), Avatar, AvatarFallback, AvatarImage, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel (+5 more)

### Community 18 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, db:generate, db:migrate, db:push, db:seed, db:studio, dev (+5 more)

### Community 19 - "[secretId]/route.ts"
Cohesion: 0.18
Nodes (10): checkProjectAccess(), DELETE, GET, PATCH, POST, RollbackSchema, SyncToEnvSchema, UpdateSecretSchema (+2 more)

### Community 20 - "menubar.tsx"
Cohesion: 0.18
Nodes (10): Menubar, MenubarCheckboxItem, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut(), MenubarSubContent (+2 more)

### Community 21 - "package.json"
Cohesion: 0.20
Nodes (9): allowScripts, esbuild, @tailwindcss/turbopack, esbuild, name, overrides, @esbuild-kit/core-utils, private (+1 more)

### Community 22 - "agents/route.ts"
Cohesion: 0.20
Nodes (9): checkProjectAccess(), CreateAgentSchema, GET, ListAgentsQuerySchema, POST, VALID_AGENT_STATUSES, VALID_AGENT_TYPES, VALID_ENVIRONMENTS (+1 more)

### Community 23 - "context-menu.tsx"
Cohesion: 0.20
Nodes (9): ContextMenuCheckboxItem, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut(), ContextMenuSubContent (+1 more)

### Community 24 - "dependencies"
Cohesion: 0.22
Nodes (9): class-variance-authority, dependencies, class-variance-authority, @radix-ui/react-dropdown-menu, @radix-ui/react-hover-card, tailwind-merge, @radix-ui/react-dropdown-menu, @radix-ui/react-hover-card (+1 more)

### Community 25 - "getCurrentUser"
Cohesion: 0.13
Nodes (31): AddTeamMemberSchema, addTeamMember(), checkProjectAccess(), createProject(), deleteSecret(), extendAgentTTL(), ExtendAgentTTLSchema, getAgentHarnesses() (+23 more)

### Community 26 - "navigation-menu.tsx"
Cohesion: 0.25
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 27 - "rbac.test.ts"
Cohesion: 0.25
Nodes (4): Permission, PERMISSIONS, Role, ROLE_HIERARCHY

### Community 28 - "What You Must Do When Invoked"
Cohesion: 0.07
Nodes (26): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+18 more)

### Community 29 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): geistMono, geistSans, metadata, Providers()

### Community 30 - "badge.tsx"
Cohesion: 0.50
Nodes (4): Badge(), BadgeProps, BadgeVariant, badgeVariants

### Community 87 - "agent-actions.ts"
Cohesion: 0.15
Nodes (22): createAgentAction(), CreateAgentSchema, deleteAgentAction(), DeleteAgentSchema, generateAgentToken(), getAgentAction(), invokeAgentAction(), InvokeAgentSchema (+14 more)

### Community 88 - "reset/route.ts"
Cohesion: 0.19
Nodes (12): main(), checkProjectAccess(), POST, ResetProjectSchema, activityLogs, agentHarnesses, AgentStatus, ProjectEnvironment (+4 more)

### Community 89 - "encryptData"
Cohesion: 0.22
Nodes (11): bulkImportSecrets(), BulkImportSecretsSchema, createAgentHarness(), createSecret(), createSecretVersion(), resetProjectToSeed(), ResetProjectToSeedSchema, syncEnvBatch() (+3 more)

### Community 90 - "Axiom — Secrets Management for AI Agents"
Cohesion: 0.20
Nodes (9): Axiom — Secrets Management for AI Agents, Database, Demo Flow, Environment Variables, Production Checklist, Project Structure, Quick Start, Scripts (+1 more)

### Community 91 - "Security Documentation — Axiom"
Cohesion: 0.20
Nodes (9): Audit Log Immutability, Compliance Notes, Demo Limitations (Known Gaps), Envelope Encryption, Ephemeral Agent Tokens, Incident Response, Membership & Permission Checks, Security Documentation — Axiom (+1 more)

### Community 92 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 93 - "Implementation Plan."
Cohesion: 0.25
Nodes (7): 1. Next.js 16 Scaffolding, Security Headers & Design System, 2. Database Schema, Migrations & Idempotent Seed (`src/lib/db/*`, `src/lib/seed.ts`, `scripts/seed.ts`), 3. Server-Only Crypto, Pure Domain Helpers, Auth/RBAC & Audit (`src/lib/*`), 4. Server Actions, Proxy Route & Optional Parity API Routes, 5. Landing Page, Command Palette & Six Dashboard Workspaces, 6. Documentation, Unit Tests & E2E Tests, Implementation Plan.

### Community 94 - "settings/route.ts"
Cohesion: 0.25
Nodes (7): checkProjectAccess(), GET, PATCH, POST, ResetProjectSchema, RotateMasterKeySchema, UpdateSettingsSchema

### Community 95 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 96 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 97 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 98 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

## Knowledge Gaps
- **451 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+446 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **47 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `cn`, `package.json`, `@clerk/nextjs`, `clsx`, `dotenv`, `drizzle-orm`, `lucide-react`, `@neondatabase/serverless`, `next`, `next-themes`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-avatar`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-label`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-popover`, `@radix-ui/react-progress`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, `react-dom`, `sonner`, `zod`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Why does `react` connect `cn` to `dependencies`, `[slug]/page.tsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `[slug]/page.tsx`, `secrets/page.tsx`, `team/page.tsx`, `command-palette.tsx`, `utils.ts`, `header.tsx`, `menubar.tsx`, `context-menu.tsx`, `navigation-menu.tsx`, `badge.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _451 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `projects.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06854838709677419 - nodes in this community are weakly interconnected._
- **Should `[slug]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08272859216255443 - nodes in this community are weakly interconnected._
- **Should `schema.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._