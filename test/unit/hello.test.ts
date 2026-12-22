import { expect, test } from "vitest"
import { GET } from "@/app/api/hello/route"

test("greets", async () => {
  expect(await GET().json()).toEqual({ message: "Hello from Cloudflare Workers" })
})
