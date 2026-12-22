# vinext-quick-start

A starting point for full-stack React apps on Cloudflare Workers, built with [vinext](https://vinext.dev) (the Next.js App Router API on Vite).

## Tech stack

- **Framework**: vinext with React 19 and TypeScript 7
- **Build tool**: Vite 8
- **Styling**: Tailwind CSS 4
- **Fonts**: Geist, copied into the build by `next/font/google`
- **Database**: D1, with SQL migrations and a small example
- **Tests**: Vitest, in the Workers runtime
- **Lint and format**: Biome
- **Hosting**: Cloudflare Workers, through the [`cf` CLI](https://developers.cloudflare.com/cf/)
- **Package manager**: pnpm

## Getting started

You need [Node.js](https://nodejs.org) 22.19 or later and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

Open <http://localhost:5173>. `pnpm db:migrate` creates the tables of the local database; run it again whenever you add a migration.

After creating a project from this template, change:

- `name` in `package.json`, and the names of the Worker and the database in `cloudflare.config.ts`
- `title` and `description` in `app/layout.tsx`
- `app/favicon.ico`

## Scripts

| Command                  | Description                                                           |
| ------------------------ | --------------------------------------------------------------------- |
| `pnpm dev`               | Start the development server. Server code runs in the Workers runtime |
| `pnpm build`             | Build for production                                                  |
| `pnpm start`             | Preview the production build locally                                  |
| `pnpm db:migrate`        | Apply new migrations to the local database                            |
| `pnpm db:migrate:remote` | Apply new migrations to the deployed database                         |
| `pnpm typecheck`         | Generate the binding types and run TypeScript                         |
| `pnpm lint`              | Lint and format, fixing what can be fixed                             |
| `pnpm check`             | Type-check and lint without changing files, for CI                    |
| `pnpm test`              | Build the app and run all tests                                       |
| `pnpm run deploy`        | Build and deploy to Cloudflare Workers                                |

Use `pnpm run deploy`, not `pnpm deploy`: the latter is a command of pnpm itself.

## Deployment

The first time, sign in and create the database. A project [without a database](#database) needs only the login:

```bash
pnpm exec cf auth login
pnpm exec cf d1 create --name <database-name>
```

Put the `uuid` it prints in `cloudflare.config.ts`, as the `id` of `DB`. The local database belongs to the id as well, so run `pnpm db:migrate` again afterwards.

Then, for this and every later deploy:

```bash
pnpm db:migrate:remote
pnpm run deploy
```

The notes page has no login: once deployed, anyone who finds it can add and delete notes. Remove it or protect it first.

To see what a deploy would upload without deploying:

```bash
pnpm build
pnpm exec cf deploy --prebuilt --mode production --dry-run
```

### Deploy on every push

In your own CI, set `CLOUDFLARE_API_TOKEN` instead of logging in.

[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) deploys a connected Git repository without a CI of your own. Its default commands call Wrangler and do not work with `cloudflare.config.ts`. Under **Settings > Build** of the Worker, set:

| Setting         | Value                                         |
| --------------- | --------------------------------------------- |
| Build command   | (empty)                                       |
| Deploy command  | `pnpm run deploy`                             |
| Preview command | `pnpm exec vinext-cloudflare previews deploy` |

- The API token it creates has no access to D1. Run `pnpm db:migrate:remote` yourself before you push, or give the token D1 edit permission and put that command in front of the deploy command.
- Previews of other branches use the same database as the deployed site. Turn them off until you have [given them their own](https://developers.cloudflare.com/workers/previews/resources/).

## Configuration

- **`cloudflare.config.ts`**: the Worker, its domains, bindings, variables and logs. A deploy removes domains and plain-text variables that are not in this file.
- **`next.config.ts`**: redirects, rewrites, headers and other Next.js options that vinext supports.
- **`vite.config.ts`**: build plugins and vinext cache adapters.

### Custom domain

```ts
workersDev: false,
domains: ["example.com"],
```

### Database

The example is a list of notes at `/notes`. To change the tables, create a file with `pnpm exec cf d1 migrations create <name>`, write SQL in it and run `pnpm db:migrate`. Do not edit a migration that has already been applied.

To remove the example but keep the database:

1. Delete `app/notes/`, `lib/notes.ts`, `test/unit/notes.test.ts` and `test/app/notes.test.ts`, and the `/notes` link in `app/page.tsx`.
2. Replace `migrations/0001_notes.sql` with a migration of your own, under another name. The unit tests need at least one.

To do without a database, do step 1 above and then:

1. Delete `migrations/`, `scripts/migrate.ts` and `test/unit/db.ts`.
2. Delete `DB` and its comment from `cloudflare.config.ts`, the two `db:` scripts from `package.json`, and `readD1Migrations` with the `miniflare` line and its comment from `vitest.config.ts`.
3. Skip the database steps in this README, and run `pnpm lint` and `pnpm test`.

A coding agent can do this for you: "Remove D1 as the README describes."

### Bindings

Declare a binding in `env` in `cloudflare.config.ts`:

```ts
CACHE: bindings.kv(),
```

Then read it in a Server Component, Route Handler or Server Action. The types come from the config file.

```ts
import { env } from "cloudflare:workers"

const value = await env.CACHE.get("key")
```

### Variables and secrets

- **Public values**: prefix them with `NEXT_PUBLIC_` in `.env`. They are written into the client bundle at build time.
- **Server variables**: declare them with `bindings.text("value")`. Values in `.env` do not reach the deployed Worker.
- **Secrets**: declare them with `bindings.secret()`. Put local values in `.dev.vars`, and set the deployed ones with:

  ```bash
  pnpm exec cf workers secrets update <NAME> --worker <worker-name> --type secret_text
  ```

  The first deploy needs the values up front, because the Worker does not exist yet:

  ```bash
  pnpm build
  pnpm exec cf deploy --prebuilt --mode production --secrets-file <file>
  ```

### Images

`next/image` requests are resized by Cloudflare Images. The free plan covers 5,000 unique transformations a month; after that, new ones fail and nothing is charged. To turn it off, remove `imagesOptimizer()` from `vite.config.ts` and `IMAGES` from `cloudflare.config.ts`.

### Caching

No shared cache is configured, so rendered pages and cached data stay in the memory of each Worker instance. Before relying on ISR or `revalidateTag()`, set up Workers Response Store, which the [vinext caching guide](https://vinext.dev/docs/guides/caching) recommends.

## Tests

- `test/unit/` calls functions inside the Workers runtime, with real local bindings. Tests that use the database import `./db`, which gives each test empty tables.
- `test/app/` requests pages from the built app over HTTP, so it also catches problems that a vinext upgrade brings.

`pnpm exec vitest --project unit` runs the unit tests on every change, without a build.

The app tests use `@cloudflare/test-server`, which Cloudflare still calls experimental.

## Project structure

```
.
├── app/                   # Pages, layouts, API routes and server actions
├── lib/                   # Code shared by pages and routes
├── migrations/            # Database changes, applied in order
├── scripts/
│   ├── clean-junk.ts      # Removes .DS_Store and similar files before a deploy
│   └── migrate.ts         # Applies migrations/ to the database of the DB binding
├── test/
├── cloudflare.config.ts
├── next.config.ts
├── vite.config.ts
└── vitest.config.ts
```

Put static files in `public/`.
