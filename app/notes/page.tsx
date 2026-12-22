import type { Metadata } from "next"
import Link from "next/link"
import { listNotes, MAX_NOTE_LENGTH } from "@/lib/notes"
import { addNoteAction, deleteNoteAction } from "./actions"

export const metadata: Metadata = { title: "Notes" }

// A database query alone does not make a page dynamic: without this line, the first rendered
// version would be cached.
export const dynamic = "force-dynamic"

export default async function NotesPage() {
  const notes = await listNotes()

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-8 px-6 py-16">
      <Link href="/" className="underline underline-offset-4">
        Back
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Notes</h1>

      <form action={addNoteAction} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 basis-64 flex-col gap-2">
          New note
          <input
            name="body"
            required
            maxLength={MAX_NOTE_LENGTH}
            autoComplete="off"
            className="min-h-11 rounded border border-current/50 bg-transparent px-3"
          />
        </label>
        <button
          type="submit"
          className="bg-foreground text-background min-h-11 rounded px-5 font-medium"
        >
          Add
        </button>
      </form>

      {notes.length === 0 ? (
        <p className="opacity-80">No notes yet.</p>
      ) : (
        <ul className="divide-y divide-current/20">
          {notes.map((note) => (
            <li key={note.id} className="flex items-center gap-4 py-3">
              <span className="min-w-0 flex-1 wrap-break-word">{note.body}</span>
              <form action={deleteNoteAction}>
                <input type="hidden" name="id" value={note.id} />
                <button
                  type="submit"
                  aria-label={`Delete note: ${note.body}`}
                  className="min-h-11 px-2 underline underline-offset-4"
                >
                  Delete
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
