import type { APIAccountEntity } from "@actual-app/core/server/api-models";
import type { ImportTransactionsOpts } from "@actual-app/core/types/api-handlers";
import type {
  ImportTransactionEntity,
  TransactionEntity,
} from "@actual-app/core/types/models";
import type { ReconcileTransactionsResult } from "@actual-app/core/server/accounts/sync";

export type {
  TransactionEntity,
  ImportTransactionEntity,
  ImportTransactionsOpts,
  ReconcileTransactionsResult,
};

export interface AddTransactionsOptions {
  learnCategories?: boolean;
  runTransfers?: boolean;
}

export type ImportTransactionsResult = ReconcileTransactionsResult & {
  errors: Array<{
    message: string;
  }>;
};

export type UpdateTransactionResult =
  | TransactionEntity[]
  | ({ id: any; transfer_id: any } | { id: any; category: any })[];

export interface ITransactionAPI {
  /** Returns all transactions for an account within a date range (YYYY-MM-DD). */
  getTransactions(
    accountId: APIAccountEntity["id"],
    startDate: string,
    endDate: string,
  ): Promise<TransactionEntity[]>;

  /** Adds transactions to an account. */
  addTransactions(
    accountId: APIAccountEntity["id"],
    transactions: Omit<ImportTransactionEntity, "account">[],
    options?: AddTransactionsOptions,
  ): Promise<"ok">;

  /** Imports transactions with reconciliation and deduplication. */
  importTransactions(
    accountId: APIAccountEntity["id"],
    transactions: ImportTransactionEntity[],
    opts?: ImportTransactionsOpts,
  ): Promise<ImportTransactionsResult>;

  /** Updates an existing transaction. */
  updateTransaction(
    id: TransactionEntity["id"],
    fields: Partial<TransactionEntity>,
  ): Promise<UpdateTransactionResult>;

  /** Deletes a transaction. */
  deleteTransaction(id: TransactionEntity["id"]): Promise<TransactionEntity[]>;
}
