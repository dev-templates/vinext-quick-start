import { env } from "cloudflare:workers"

export const MAX_NOTE_LENGTH = 500

export interface Note {
  id: number
  body: string
  createdAt: string
}

/** The latest 50 notes, newest first. */
export async function listNotes(): Promise<Note[]> {
  const { results } = await env.DB.prepare(
    "SELECT id, body, created_at AS createdAt FROM notes ORDER BY id DESC LIMIT 50",
  ).all<Note>()
  return results
}

/** Saves a note and says whether it did: text that is empty or too long is not saved. */
export async function addNote(text: string): Promise<boolean> {
  const body = text.trim()
  if (!body || body.length > MAX_NOTE_LENGTH) return false
  await env.DB.prepare("INSERT INTO notes (body) VALUES (?)").bind(body).run()
  return true
}

export async function deleteNote(id: number): Promise<void> {
  await env.DB.prepare("DELETE FROM notes WHERE id = ?").bind(id).run()
}
