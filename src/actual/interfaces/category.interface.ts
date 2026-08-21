import type {
  APICategoryEntity,
  APICategoryGroupEntity,
} from "@actual-app/core/server/api-models";

export type { APICategoryEntity, APICategoryGroupEntity };

export interface CategoryQueryOptions {
  hidden?: boolean;
}

export interface ICategoryAPI {
  /** Returns all categories. */
  getCategories(options?: CategoryQueryOptions): Promise<APICategoryEntity[]>;

  /** Creates a new category and returns its ID. */
  createCategory(category: Omit<APICategoryEntity, "id">): Promise<string>;

  /** Updates an existing category. */
  updateCategory(
    id: APICategoryEntity["id"],
    fields: Partial<APICategoryEntity>,
  ): Promise<void>;

  /** Deletes a category, optionally transferring transactions to another category. */
  deleteCategory(
    id: APICategoryEntity["id"],
    transferCategoryId?: APICategoryEntity["id"],
  ): Promise<void>;

  /** Returns all category groups. */
  getCategoryGroups(
    options?: CategoryQueryOptions,
  ): Promise<APICategoryGroupEntity[]>;

  /** Creates a new category group and returns its ID. */
  createCategoryGroup(
    group: Omit<APICategoryGroupEntity, "id">,
  ): Promise<string>;

  /** Updates an existing category group. */
  updateCategoryGroup(
    id: APICategoryGroupEntity["id"],
    fields: Partial<APICategoryGroupEntity>,
  ): Promise<void>;

  /** Deletes a category group, optionally transferring categories to another group. */
  deleteCategoryGroup(
    id: APICategoryGroupEntity["id"],
    transferCategoryId?: APICategoryEntity["id"],
  ): Promise<void>;
}
