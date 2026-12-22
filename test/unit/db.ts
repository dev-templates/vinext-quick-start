import { applyD1Migrations, type D1Migration, reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { beforeEach } from "vitest"

declare global {
  namespace Cloudflare {
    interface Env {
      // Set in vitest.config.ts.
      TEST_MIGRATIONS: D1Migration[]
    }
  }
}

// Import this file in tests that use the database. Each of their tests starts with empty tables.
beforeEach(async () => {
  await reset()
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS)
})
