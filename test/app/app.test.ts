import { createTestServer } from "@cloudflare/test-server"
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest"

const server = createTestServer({ workers: [{ projectDir: "./" }] })

beforeAll(() => server.listen())
afterAll(() => server.close())

beforeEach(async () => {
  await server.reset()
  await server.getWorker().applyD1Migrations("DB")
})

test("renders the home page", async () => {
  const response = await request("/")

  expect(response.status).toBe(200)
  expect(await response.text()).toContain("<h1")
})

test("answers the API route", async () => {
  const response = await request("/api/hello")

  expect(await response.json()).toEqual({ message: "Hello from Cloudflare Workers" })
})

test("answers an unknown address with 404", async () => {
  expect((await request("/no-such-page")).status).toBe(404)
})

test("adds and deletes a note through the forms, without JavaScript", async () => {
  await submit("Add", { body: "Buy milk" })
  expect(await notesPage()).toContain("Buy milk")

  await submit("Delete")
  expect(await notesPage()).toContain("No notes yet.")
})

async function request(path: string, init?: RequestInit) {
  const { url } = await server.listen()
  return fetch(new URL(path, url), init)
}

async function notesPage() {
  const response = await request("/notes")
  expect(response.status).toBe(200)
  const html = await response.text()
  return html.slice(html.indexOf("<main"), html.indexOf("</main>"))
}

/** Sends the form that has the given button, with its hidden fields, as a browser would. */
async function submit(button: string, fields: Record<string, string> = {}) {
  const forms = (await notesPage()).match(/<form[\s\S]*?<\/form>/g) ?? []
  const form = forms.find((html) => html.includes(`>${button}</button>`))
  if (!form) throw new Error(`There is no form with the button "${button}"`)

  const data = new FormData()
  for (const [input] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    data.set(attribute(input, "name"), attribute(input, "value"))
  }
  for (const [name, value] of Object.entries(fields)) data.set(name, value)

  const response = await request("/notes", { method: "POST", body: data })
  expect(response.ok).toBe(true)
}

function attribute(html: string, name: string) {
  return (html.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? "").replaceAll("&quot;", '"')
}
