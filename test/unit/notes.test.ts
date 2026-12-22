import { expect, test } from "vitest"
import { addNote, deleteNote, listNotes, MAX_NOTE_LENGTH } from "@/lib/notes"
import "./db"

test("lists notes newest first", async () => {
  await addNote("first")
  await addNote("  second  ")

  expect((await listNotes()).map((note) => note.body)).toEqual(["second", "first"])
})

test("does not save text that is empty or too long", async () => {
  expect(await addNote("   ")).toBe(false)
  expect(await addNote("a".repeat(MAX_NOTE_LENGTH + 1))).toBe(false)
  expect(await addNote("a".repeat(MAX_NOTE_LENGTH))).toBe(true)

  expect(await listNotes()).toHaveLength(1)
})

test("deletes only the given note", async () => {
  await addNote("keep")
  await addNote("remove")
  const [remove] = await listNotes()

  await deleteNote(remove.id)

  expect((await listNotes()).map((note) => note.body)).toEqual(["keep"])
})
