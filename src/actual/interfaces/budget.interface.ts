import type {
  APIFileEntity,
  APICategoryEntity,
} from "@actual-app/core/server/api-models";
import type { ImportableBudgetType } from "@actual-app/core/server/importers/index";
import type { SyncedPrefs } from "@actual-app/core/types/prefs";

export type { APIFileEntity, ImportableBudgetType, SyncedPrefs };

export interface BudgetMonthDetail {
  month: string;
  incomeAvailable: number;
  lastMonthOverspent: number;
  forNextMonth: number;
  totalBudgeted: number;
  toBudget: number;
  fromLastMonth: number;
  totalIncome: number;
  totalSpent: number;
  totalBalance: number;
  categoryGroups: Array<
    Record<string, unknown> & {
      categories?: Record<string, unknown>[];
    }
  >;
}

export type ServerVersionResult =
  { error: "no-server" } | { error: "network-failure" } | { version: string };

export interface DownloadBudgetOptions {
  password?: string;
}

export interface ImportBudgetOptions {
  type?: ImportableBudgetType;
  filename?: string;
}

export interface IBudgetAPI {
  /** Loads a local budget file by budgetId. */
  loadBudget(budgetId: string): Promise<void>;

  /** Downloads a remote budget using its syncId. */
  downloadBudget(
    syncId: string,
    options?: DownloadBudgetOptions,
  ): Promise<void>;

  /** Returns all available budgets (local and remote files). */
  getBudgets(): Promise<APIFileEntity[]>;

  /** Imports a budget from raw contents or a file path. */
  importBudget(
    input: string | ArrayBuffer | Uint8Array,
    options?: ImportBudgetOptions,
  ): Promise<{ id: string }>;

  /** Exports the currently loaded budget as a zip buffer. */
  exportBudget(): Promise<Uint8Array>;

  /** Syncs the current budget changes with the server. */
  sync(): Promise<void>;

  /** Runs multiple budget updates in a single batch transaction. */
  batchBudgetUpdates(func: () => Promise<void>): Promise<void>;

  /** Helper to run custom import operations inside a new budget context. */
  runImport(budgetName: string, func: () => Promise<void>): Promise<void>;

  /** Returns list of all budget months (YYYY-MM). */
  getBudgetMonths(): Promise<string[]>;

  /** Returns detailed budget info for a specific month (YYYY-MM). */
  getBudgetMonth(month: string): Promise<BudgetMonthDetail>;

  /** Sets budgeted amount for a category in a given month. */
  setBudgetAmount(
    month: string,
    categoryId: APICategoryEntity["id"],
    value: number,
  ): Promise<void>;

  /** Toggles carryover of overspending for a category in a given month. */
  setBudgetCarryover(
    month: string,
    categoryId: APICategoryEntity["id"],
    flag: boolean,
  ): Promise<void>;

  /** Holds an amount of budget for the next month. */
  holdBudgetForNextMonth(month: string, amount: number): Promise<boolean>;

  /** Resets held budget for a given month. */
  resetBudgetHold(month: string): Promise<void>;

  /** Returns server version information. */
  getServerVersion(): Promise<ServerVersionResult>;

  /** Returns synced preferences for the current budget. */
  getPreferences(): Promise<SyncedPrefs>;
}
