import type { APIAccountEntity } from "@actual-app/core/server/api-models";

export type { APIAccountEntity };

export interface IAccountAPI {
  /** Returns an array of all accounts. */
  getAccounts(): Promise<APIAccountEntity[]>;

  /** Creates a new account and returns its ID. */
  createAccount(
    account: Omit<APIAccountEntity, "id">,
    initialBalance?: number,
  ): Promise<string>;

  /** Updates fields on an existing account. */
  updateAccount(
    id: APIAccountEntity["id"],
    fields: Partial<APIAccountEntity>,
  ): Promise<void>;

  /** Closes an account, optionally transferring its remaining balance to another account/category. */
  closeAccount(
    id: APIAccountEntity["id"],
    transferAccountId?: APIAccountEntity["id"],
    transferCategoryId?: string,
  ): Promise<void>;

  /** Reopens a previously closed account. */
  reopenAccount(id: APIAccountEntity["id"]): Promise<void>;

  /** Deletes an account permanently. */
  deleteAccount(id: APIAccountEntity["id"]): Promise<void>;

  /** Returns the balance of an account, optionally at a specific cutoff date. */
  getAccountBalance(id: APIAccountEntity["id"], cutoff?: Date): Promise<number>;
}
