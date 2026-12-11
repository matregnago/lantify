# Lantify

Counter-Strike 2 (CS2) match history and HLTV-style stats platform for LAN parties. Parses MatchZy `.dem` files into PostgreSQL and provides LAN series tracking, leaderboards, player profiles, match breakdowns (utility, flashes, duels, clutches), and head-to-head duel matrices.

## Stack

- **Web:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Radix UI, Recharts
- **Parser:** Bun CLI + `@akiver/cs-demo-analyzer`
- **Database:** PostgreSQL 16 + Drizzle ORM
- **Monorepo:** Turborepo, Bun workspaces, Biome

## Structure

- `apps/web` — Next.js web application
- `apps/parser` — CS2 `.dem` parser and DB ingestion CLI
- `packages/database` — Drizzle schema, migrations, and repositories
- `packages/stats` — HLTV metrics extraction and weighted aggregators
- `packages/contracts` — Shared DTOs, enums, and Zod schemas
- `packages/steam` — Steam Web API profile sync

## Getting Started

**Requirements:** [Bun](https://bun.sh/) (`>= 1.2`) and [Docker](https://www.docker.com/) *(optional: `nix develop` via `flake.nix`)*.

```bash
# 1. Install dependencies and create .env
bun install
cp .env.example .env

# 2. Start PostgreSQL and run migrations
docker compose up -d
(cd packages/database && bun run db:migrate)

# 3. Seed database with included sample JSONs
(cd apps/parser && bun run parse -- --skip-demo-parse)

# 4. Run dev server
bun run dev
```

- App: `http://localhost:3000`
- Drizzle Studio: `https://local.drizzle.studio`

## Importing Demos

Place `.dem` files in `apps/parser/demos/` and run from `apps/parser`:

```bash
# Parse & import a LAN folder
bun run parse -- --dir ./demos/lan-jul-2026 --lan lan-jul-2026 --lan-name "LAN Julho 2026" --concurrency 4

# Import already-parsed JSONs from apps/parser/output
bun run parse -- --skip-demo-parse --concurrency 4
```

Imports are idempotent by demo checksum. Optional flags: `--no-steam-sync`, `--no-revalidate`.
