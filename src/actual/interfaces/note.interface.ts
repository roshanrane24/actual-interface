import type { NoteEntity } from "@actual-app/core/types/models";

export type { NoteEntity };

export interface INoteAPI {
  /** Returns a note by entity ID (e.g. transaction, account, category), or null if not found. */
  getNote(id: NoteEntity["id"]): Promise<NoteEntity | null>;

  /** Updates or sets the note for a given entity ID. */
  updateNote(id: NoteEntity["id"], note: NoteEntity["note"]): Promise<void>;
}
