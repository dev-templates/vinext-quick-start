import { createTestServer } from "@cloudflare/test-server"
import { afterAll, beforeAll, beforeEach } from "vitest"

/** The built app, with empty storage at the start of each test. */
export const server = createTestServer({ workers: [{ projectDir: "./" }] })

beforeAll(() => server.listen())
afterAll(() => server.close())
beforeEach(() => server.reset())

export async function request(path: string, init?: RequestInit) {
  const { url } = await server.listen()
  return fetch(new URL(path, url), init)
}
