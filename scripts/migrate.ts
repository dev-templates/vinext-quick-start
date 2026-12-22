/**
 * Applies the files in migrations/ to the database of the DB binding.
 *
 * `cf d1 migrations` takes only a database id. This reads it from cloudflare.config.ts, so that
 * the id is written in one place. Arguments such as --local are passed on.
 */
import { spawnSync } from "node:child_process"
import config from "../cloudflare.config.ts"

const { id } = config.worker.env.DB
const args = process.argv.slice(2)

if (!id || (!args.includes("--local") && id.startsWith("00000000-"))) {
  console.error("Create the database first and put its id in cloudflare.config.ts. See the README.")
  process.exit(1)
}

const { status } = spawnSync("cf", ["d1", "migrations", "apply", id, ...args], {
  stdio: "inherit",
  shell: process.platform === "win32",
})
process.exit(status ?? 1)
