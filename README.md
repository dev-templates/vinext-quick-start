# vinext-quick-start

A starting point for full-stack React apps on Cloudflare Workers, built with [vinext](https://vinext.dev) (the Next.js App Router API on Vite).

## Tech stack

- **Framework**: vinext with React 19 and TypeScript 7
- **Build tool**: Vite 8
- **Styling**: Tailwind CSS 4
- **Fonts**: Geist, copied into the build by `next/font/google`
- **Lint and format**: Biome
- **Hosting**: Cloudflare Workers, through the [`cf` CLI](https://developers.cloudflare.com/cf/)
- **Package manager**: Bun

## Getting started

You need [Bun](https://bun.com) to install packages and run scripts, and a current [Node.js](https://nodejs.org) release: `cf` and Vite run on Node.js, and `cf` does not support the Bun runtime. Do not pass `--bun` to the scripts.

```bash
bun install
bun run dev
```

Open <http://localhost:5173>.

After creating a project from this template, change:

- `name` in `package.json` and in `cloudflare.config.ts` (the second one is the name of the Worker)
- `title` and `description` in `app/layout.tsx`
- `app/favicon.ico`

## Scripts

| Command             | Description                                                           |
| ------------------- | --------------------------------------------------------------------- |
| `bun run dev`       | Start the development server. Server code runs in the Workers runtime |
| `bun run build`     | Build for production                                                  |
| `bun run start`     | Preview the production build locally                                  |
| `bun run typecheck` | Generate the binding types and run TypeScript                         |
| `bun run lint`      | Lint and format, fixing what can be fixed                             |
| `bun run check`     | Type-check and lint without changing files, for CI                    |
| `bun run deploy`    | Build and deploy to Cloudflare Workers                                |

Use `bun run build`, not `bun build`: the latter starts Bun's own bundler.

## Deployment

```bash
bunx cf auth login
bun run deploy
```

In CI, set `CLOUDFLARE_API_TOKEN` instead of logging in.

To see what a deploy would upload without deploying:

```bash
bun run build
bunx cf deploy --prebuilt --mode production --dry-run
```

## Configuration

- **`cloudflare.config.ts`**: the Worker, its domains, bindings, variables and logs. A deploy removes domains and plain-text variables that are not in this file.
- **`next.config.ts`**: redirects, rewrites, headers and other Next.js options that vinext supports.
- **`vite.config.ts`**: build plugins and vinext cache adapters.

### Custom domain

```ts
workersDev: false,
domains: ["example.com"],
```

### Bindings

Declare a binding in `env` in `cloudflare.config.ts`:

```ts
DB: bindings.d1({ name: "my-db" }),
```

Then read it in a Server Component, Route Handler or Server Action. The types come from the config file.

```ts
import { env } from "cloudflare:workers"

const posts = await env.DB.prepare("SELECT * FROM posts").all()
```

### Variables and secrets

- **Public values**: prefix them with `NEXT_PUBLIC_` in `.env`. They are written into the client bundle at build time.
- **Server variables**: declare them with `bindings.text("value")`. Values in `.env` do not reach the deployed Worker.
- **Secrets**: declare them with `bindings.secret()`. Put local values in `.dev.vars`, and set the deployed ones with:

  ```bash
  bunx cf workers secrets update <NAME> --worker <worker-name> --type secret_text
  ```

  The first deploy needs the values up front, because the Worker does not exist yet:

  ```bash
  bun run build
  bunx cf deploy --prebuilt --mode production --secrets-file <file>
  ```

### Images

`next/image` requests are resized by Cloudflare Images. The free plan covers 5,000 unique transformations a month; after that, new ones fail and nothing is charged. To turn it off, remove `imagesOptimizer()` from `vite.config.ts` and `IMAGES` from `cloudflare.config.ts`.

### Caching

No shared cache is configured, so rendered pages and cached data stay in the memory of each Worker instance. Before relying on ISR or `revalidateTag()`, choose an adapter from the [vinext caching guide](https://vinext.dev/docs/guides/caching).

## Project structure

```
.
├── app/                   # Pages, layouts and API routes
│   ├── api/hello/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── scripts/clean-junk.ts  # Removes .DS_Store and similar files before a deploy
├── cloudflare.config.ts
├── next.config.ts
└── vite.config.ts
```

Put static files in `public/`.
