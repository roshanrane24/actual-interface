import type { APIAccountEntity } from "@actual-app/core/server/api-models";

export interface BankSyncOptions {
  accountId?: APIAccountEntity["id"];
}

export interface IBankSyncAPI {
  /** Runs bank synchronization, optionally for a specific account. */
  runBankSync(options?: BankSyncOptions): Promise<void>;
}
