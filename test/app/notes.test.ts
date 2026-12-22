import { beforeEach, expect, test } from "vitest"
import { request, server } from "./server"

beforeEach(() => server.getWorker().applyD1Migrations("DB"))

test("adds and deletes a note through the forms, without JavaScript", async () => {
  await submit("Add", { body: "Buy milk" })
  expect(await notesPage()).toContain("Buy milk")

  await submit("Delete")
  expect(await notesPage()).toContain("No notes yet.")
})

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
