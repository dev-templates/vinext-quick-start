/**
 * Deletes files the operating system leaves in public/ (.DS_Store, ._*, Thumbs.db, desktop.ini).
 *
 * public/ is copied into the build and uploaded as is; .gitignore does not prevent that.
 */
import { existsSync, readdirSync, rmSync } from "node:fs"
import path from "node:path"

const JUNK = /^(?:\.DS_Store|\._.*|Thumbs\.db|desktop\.ini)$/i
const root = path.resolve(import.meta.dirname, "../public")

const entries = existsSync(root) ? readdirSync(root, { recursive: true, withFileTypes: true }) : []

for (const entry of entries) {
  if (!entry.isFile() || !JUNK.test(entry.name)) continue
  const file = path.join(entry.parentPath, entry.name)
  rmSync(file)
  console.log(`Deleted ${path.relative(root, file)}`)
}
