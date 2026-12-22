import { bindings, defineConfig } from "cf/config"

/**
 * What the Worker is on Cloudflare. A deploy makes the deployed Worker match this file: a domain
 * or a plain-text variable that is missing here is removed from it. Secrets are kept.
 *
 * Reference: https://developers.cloudflare.com/cf/projects/cloudflare-config/
 */
export default defineConfig({
  // Needed only when your login can access more than one account.
  // CLOUDFLARE_ACCOUNT_ID works too.
  // accountId: "<your-account-id>",

  worker: {
    name: "vinext-quick-start",
    // Node.js APIs are on by default since 2026-08-04, so no compatibility flag is needed.
    compatibilityDate: "2026-12-22",
    entrypoint: "vinext/server/fetch-handler",

    // Everything but the hashed build output goes through the Worker first, so that
    // middleware also runs for the files in public/. Keep both exclusions.
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },

    // ── Domains ─────────────────────────────────────────────────────
    // Serve on <name>.<subdomain>.workers.dev. Turn it off once you have a custom domain.
    workersDev: true,
    // domains: ["example.com"],

    // ── Logs, traces and issues ─────────────────────────────────────
    // Issues groups errors that belong together. On a paid plan, logs and traces beyond the
    // included amount are billed; lower the sampling rates to store fewer of them.
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
      issues: { enabled: true },
    },

    // Run the Worker close to your backend instead of close to the visitor.
    // placement: { mode: "smart" },

    // ── Bindings and variables ──────────────────────────────────────
    // Read them on the server with `import { env } from "cloudflare:workers"`.
    env: {
      // Required by vinext to serve public/ files.
      ASSETS: bindings.assets(),
      // Resizes next/image requests, see imagesOptimizer() in vite.config.ts.
      IMAGES: bindings.images(),
      // The tables are in migrations/. This id is a placeholder that works only locally; before
      // the first deploy, replace it with the one `cf d1 create` prints (see the README).
      DB: bindings.d1({
        name: "vinext-quick-start",
        id: "00000000-0000-4000-8000-000000000000",
      }),

      // KV: bindings.kv(),
      // BUCKET: bindings.r2({ name: "my-bucket" }),
      // APP_ENV: bindings.text("production"),
      // A declared secret is required: the deploy fails until it has a value.
      // API_TOKEN: bindings.secret(),
    },
  },
})
