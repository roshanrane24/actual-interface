import type { APITagEntity } from "@actual-app/core/server/api-models";

export type { APITagEntity };

export interface ITagAPI {
  /** Returns all tags. */
  getTags(): Promise<APITagEntity[]>;

  /** Creates a new tag and returns its ID. */
  createTag(tag: Omit<APITagEntity, "id">): Promise<string>;

  /** Updates an existing tag. */
  updateTag(
    id: APITagEntity["id"],
    fields: Partial<Omit<APITagEntity, "id">>,
  ): Promise<void>;

  /** Deletes a tag. */
  deleteTag(id: APITagEntity["id"]): Promise<void>;
}
