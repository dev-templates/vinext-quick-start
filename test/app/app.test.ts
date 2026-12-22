import { expect, test } from "vitest"
import { request } from "./server"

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
