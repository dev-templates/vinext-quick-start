import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: [
      {
        // Functions, called directly inside the Workers runtime with a real local D1.
        plugins: [
          cloudflareTest(async () => ({
            // Bindings come from cloudflare.config.ts; the app itself needs a build to run.
            config: true,
            main: "test/unit/worker.ts",
            miniflare: { bindings: { TEST_MIGRATIONS: await readD1Migrations("migrations") } },
          })),
        ],
        resolve: { alias: { "@": import.meta.dirname } },
        test: {
          name: "unit",
          include: ["test/unit/**/*.test.ts"],
          setupFiles: ["test/unit/setup.ts"],
        },
      },
      {
        // The built app, requested over HTTP. Needs `vite build` first.
        test: { name: "app", include: ["test/app/**/*.test.ts"] },
      },
    ],
  },
})
