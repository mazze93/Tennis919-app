# Tennis 919

**Tennis is for everyone.** Community platform for [Tennis 919](https://tennis-919.com), an inclusive tennis community in Durham, NC — events, clinics, merch, and a place to find your people on the court.

> Status: active development — core site and content in place, commerce and member features in progress.

## Stack

- **Frontend:** React 19 + TypeScript 7, Vite 8, Tailwind CSS 4, Radix UI (shadcn/ui)
- **Backend:** Express 5 + TypeScript (`server/`); storage is in-memory (`MemStorage`) for now
- **Database:** PostgreSQL (Neon serverless) with Drizzle ORM

## Development

```bash
npm install
npm run dev        # dev server (tsx, hot reload)
npm run check      # typecheck
npm run build      # production build (vite + esbuild)
npm run start      # serve the production build
npm run db:push    # push Drizzle schema to the database
```

`npm run db:push` requires `DATABASE_URL` (PostgreSQL connection string). Node `^20.19 || >=22.12`.

CI (`.github/workflows/ci.yml`) type-checks, builds, boots the production server, and gates
dependencies with `npm audit` plus [Theatre of Dependencies](https://github.com/mazze93/theatre-of-dependencies),
which prints the scoped `overrides` patch whenever an advisory appears.

## Repo layout

- `client/` — React app
- `server/` — Express API and SSR entry points
- `shared/` — Drizzle schema and types shared across client/server
- `attached_assets/` — brand imagery and content used by the app (`@assets` alias)
- `docs/` — deployment notes

## License

MIT — pending merge of the license PR.
