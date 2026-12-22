"use server"

import { revalidatePath } from "next/cache"
import { addNote, deleteNote } from "@/lib/notes"

// Anyone who can reach the site can call a server action. Check who is calling here before
// using this for real data.

export async function addNoteAction(form: FormData) {
  await addNote(String(form.get("body") ?? ""))
  revalidatePath("/notes")
}

export async function deleteNoteAction(form: FormData) {
  await deleteNote(Number(form.get("id")))
  revalidatePath("/notes")
}
