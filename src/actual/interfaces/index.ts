import type { InitConfig } from "@actual-app/core/server/main";
import type { IAccountAPI } from "./account.interface.js";
import type { ITransactionAPI } from "./transaction.interface.js";
import type { ICategoryAPI } from "./category.interface.js";
import type { IBudgetAPI } from "./budget.interface.js";
import type { IPayeeAPI } from "./payee.interface.js";
import type { ITagAPI } from "./tag.interface.js";
import type { IRuleAPI } from "./rule.interface.js";
import type { IScheduleAPI } from "./schedule.interface.js";
import type { INoteAPI } from "./note.interface.js";
import type { IBankSyncAPI } from "./bank-sync.interface.js";
import type { IQueryAPI, IUtilsAPI } from "./query.interface.js";

export * from "./account.interface.js";
export * from "./transaction.interface.js";
export * from "./category.interface.js";
export * from "./budget.interface.js";
export * from "./payee.interface.js";
export * from "./tag.interface.js";
export * from "./rule.interface.js";
export * from "./schedule.interface.js";
export * from "./note.interface.js";
export * from "./bank-sync.interface.js";
export * from "./query.interface.js";

export interface IActualAPI
  extends
    IAccountAPI,
    ITransactionAPI,
    ICategoryAPI,
    IBudgetAPI,
    IPayeeAPI,
    ITagAPI,
    IRuleAPI,
    IScheduleAPI,
    INoteAPI,
    IBankSyncAPI,
    IQueryAPI,
    IUtilsAPI {
  /** Initialize connection to Actual server and load budget if configured */
  init(config?: Partial<InitConfig>): Promise<void>;

  /** Safely shut down the Actual API instance and background synchronization */
  shutdown(): Promise<void>;

  /** Modular sub-interfaces */
  readonly accounts: IAccountAPI;
  readonly transactions: ITransactionAPI;
  readonly categories: ICategoryAPI;
  readonly budgets: IBudgetAPI;
  readonly payees: IPayeeAPI;
  readonly tags: ITagAPI;
  readonly rules: IRuleAPI;
  readonly schedules: IScheduleAPI;
  readonly notes: INoteAPI;
  readonly bankSync: IBankSyncAPI;
  readonly query: IQueryAPI;
  readonly utils: IUtilsAPI;
}
