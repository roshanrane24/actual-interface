import type { APIPayeeEntity } from "@actual-app/core/server/api-models";

export type { APIPayeeEntity };

export interface IPayeeAPI {
  /** Returns all payees. */
  getPayees(): Promise<APIPayeeEntity[]>;

  /** Returns commonly used payees. */
  getCommonPayees(): Promise<APIPayeeEntity[]>;

  /** Creates a new payee and returns its ID. */
  createPayee(payee: Omit<APIPayeeEntity, "id">): Promise<string>;

  /** Updates an existing payee. */
  updatePayee(
    id: APIPayeeEntity["id"],
    fields: Partial<APIPayeeEntity>,
  ): Promise<void>;

  /** Deletes a payee. */
  deletePayee(id: APIPayeeEntity["id"]): Promise<void>;

  /** Merges multiple payees into a single target payee. */
  mergePayees(
    targetId: APIPayeeEntity["id"],
    mergeIds: APIPayeeEntity["id"][],
  ): Promise<void>;
}
