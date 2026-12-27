import fs from "node:fs/promises";
import path from "node:path";
import actual from "@actual-app/api";
import type { InitConfig } from "@actual-app/core/server/main";
import { actual as actualConfig } from "../config/index.js";
import logger from "../utils/logger.js";
import type {
  IActualAPI,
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
  IUtilsAPI,
  APIAccountEntity,
  APICategoryEntity,
  APICategoryGroupEntity,
  APIFileEntity,
  APIPayeeEntity,
  APIScheduleEntity,
  APITagEntity,
  RuleEntity,
  NewRuleEntity,
  NoteEntity,
  TransactionEntity,
  ImportTransactionEntity,
  ImportTransactionsOpts,
  AddTransactionsOptions,
  ImportTransactionsResult,
  UpdateTransactionResult,
  BudgetMonthDetail,
  ServerVersionResult,
  DownloadBudgetOptions,
  ImportBudgetOptions,
  CategoryQueryOptions,
  BankSyncOptions,
  NamedEntityType,
  SyncedPrefs,
} from "./interfaces/index.js";

export * from "./interfaces/index.js";

export class Actual implements IActualAPI {
  static instance: Actual;
  private isInitialized: boolean = false;
  private initPromise: Promise<void> | null = null;
  private currentInitConfig: InitConfig | null = null;
  private currentSyncId: string | null = null;
  private syncDeferDepth: number = 0;

  constructor() {
    if (Actual.instance) {
      return Actual.instance;
    }

    Actual.instance = this;
    this.setupShutdownHooks();
  }

  public static getInstance(): Actual {
    if (!Actual.instance) {
      Actual.instance = new Actual();
    }
    return Actual.instance;
  }

  public getStatus(): "UP" | "DOWN" {
    return this.isInitialized ? "UP" : "DOWN";
  }

  public async init(config?: Partial<InitConfig>): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        const initConfig: InitConfig = {
          dataDir: config?.dataDir ?? actualConfig.dataDir,
          password: config?.password ?? actualConfig.password,
          serverURL: config?.serverURL ?? actualConfig.serverURL,
          verbose: config?.verbose ?? actualConfig.verbose,
        };
        this.currentInitConfig = initConfig;

        await actual.init(initConfig);

        if (actualConfig.syncId && actualConfig.syncId !== "sync-id") {
          try {
            await this.downloadBudgetWithRecovery(actualConfig.syncId);
          } catch (downloadErr) {
            try {
              await actual.shutdown();
            } catch {
              // ignore shutdown error during failed init
            }
            throw downloadErr;
          }
        }

        this.isInitialized = true;
        logger.info("✅ Actual API Initialized");
      } catch (err) {
        logger.error("❌ Failed to initialize Actual API:", err);
        throw err;
      } finally {
        this.initPromise = null;
      }
    })();

    return this.initPromise;
  }

  public async shutdown(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }
    try {
      await actual.shutdown();
      this.isInitialized = false;
      logger.info("🛑 Actual API Shutdown successfully");
    } catch (err) {
      logger.error("Error shutting down Actual API:", err);
      throw err;
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.init();
    }
  }

  private async syncAfterMutation(): Promise<void> {
    if (this.syncDeferDepth === 0) {
      await this.sync();
    }
  }

  private setupShutdownHooks(): void {
    const shutdownHandler = async () => {
      try {
        await this.shutdown();
      } catch {
        // ignore errors on exit
      }
      process.exit(0);
    };

    process.on("SIGINT", shutdownHandler);
    process.on("SIGTERM", shutdownHandler);
    process.on("beforeExit", async () => {
      await this.shutdown();
    });
  }

  // ==========================================
  // Account APIs (IAccountAPI)
  // ==========================================

  public async getAccounts(): Promise<APIAccountEntity[]> {
    await this.ensureInitialized();
    return actual.getAccounts();
  }

  public async createAccount(
    account: Omit<APIAccountEntity, "id">,
    initialBalance?: number,
  ): Promise<string> {
    await this.ensureInitialized();
    const result = await actual.createAccount(account, initialBalance);
    await this.syncAfterMutation();
    return result;
  }

  public async updateAccount(
    id: APIAccountEntity["id"],
    fields: Partial<APIAccountEntity>,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.updateAccount(id, fields);
    await this.syncAfterMutation();
  }

  public async closeAccount(
    id: APIAccountEntity["id"],
    transferAccountId?: APIAccountEntity["id"],
    transferCategoryId?: string,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.closeAccount(id, transferAccountId, transferCategoryId);
    await this.syncAfterMutation();
  }

  public async reopenAccount(id: APIAccountEntity["id"]): Promise<void> {
    await this.ensureInitialized();
    await actual.reopenAccount(id);
    await this.syncAfterMutation();
  }

  public async deleteAccount(id: APIAccountEntity["id"]): Promise<void> {
    await this.ensureInitialized();
    return actual.deleteAccount(id);
  }

  public async getAccountBalance(
    id: APIAccountEntity["id"],
    cutoff?: Date,
  ): Promise<number> {
    await this.ensureInitialized();
    return actual.getAccountBalance(id, cutoff);
  }

  // ==========================================
  // Transaction APIs (ITransactionAPI)
  // ==========================================

  public async getTransactions(
    accountId: APIAccountEntity["id"],
    startDate: string,
    endDate: string,
  ): Promise<TransactionEntity[]> {
    await this.ensureInitialized();
    return actual.getTransactions(accountId, startDate, endDate);
  }

  public async addTransactions(
    accountId: APIAccountEntity["id"],
    transactions: Omit<ImportTransactionEntity, "account">[],
    options?: AddTransactionsOptions,
  ): Promise<"ok"> {
    await this.ensureInitialized();
    const result = await actual.addTransactions(
      accountId,
      transactions,
      options,
    );
    await this.syncAfterMutation();
    return result;
  }

  public async importTransactions(
    accountId: APIAccountEntity["id"],
    transactions: ImportTransactionEntity[],
    opts?: ImportTransactionsOpts,
  ): Promise<ImportTransactionsResult> {
    await this.ensureInitialized();
    const result = await actual.importTransactions(
      accountId,
      transactions,
      opts,
    );
    await this.syncAfterMutation();
    return result;
  }

  public async updateTransaction(
    id: TransactionEntity["id"],
    fields: Partial<TransactionEntity>,
  ): Promise<UpdateTransactionResult> {
    await this.ensureInitialized();
    const result = await actual.updateTransaction(id, fields);
    await this.syncAfterMutation();
    return result;
  }

  public async deleteTransaction(
    id: TransactionEntity["id"],
  ): Promise<TransactionEntity[]> {
    await this.ensureInitialized();
    return actual.deleteTransaction(id);
  }

  // ==========================================
  // Category APIs (ICategoryAPI)
  // ==========================================

  public async getCategories(
    options?: CategoryQueryOptions,
  ): Promise<APICategoryEntity[]> {
    await this.ensureInitialized();
    return actual.getCategories(options);
  }

  public async createCategory(
    category: Omit<APICategoryEntity, "id">,
  ): Promise<string> {
    await this.ensureInitialized();
    const result = await actual.createCategory(category);
    await this.syncAfterMutation();
    return result;
  }

  public async updateCategory(
    id: APICategoryEntity["id"],
    fields: Partial<APICategoryEntity>,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.updateCategory(id, fields);
    await this.syncAfterMutation();
  }

  public async deleteCategory(
    id: APICategoryEntity["id"],
    transferCategoryId?: APICategoryEntity["id"],
  ): Promise<void> {
    await this.ensureInitialized();
    return actual.deleteCategory(id, transferCategoryId);
  }

  public async getCategoryGroups(
    options?: CategoryQueryOptions,
  ): Promise<APICategoryGroupEntity[]> {
    await this.ensureInitialized();
    return actual.getCategoryGroups(options);
  }

  public async createCategoryGroup(
    group: Omit<APICategoryGroupEntity, "id">,
  ): Promise<string> {
    await this.ensureInitialized();
    const result = await actual.createCategoryGroup(group);
    await this.syncAfterMutation();
    return result;
  }

  public async updateCategoryGroup(
    id: APICategoryGroupEntity["id"],
    fields: Partial<APICategoryGroupEntity>,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.updateCategoryGroup(id, fields);
    await this.syncAfterMutation();
  }

  public async deleteCategoryGroup(
    id: APICategoryGroupEntity["id"],
    transferCategoryId?: APICategoryEntity["id"],
  ): Promise<void> {
    await this.ensureInitialized();
    return actual.deleteCategoryGroup(id, transferCategoryId);
  }

  // ==========================================
  // Budget APIs (IBudgetAPI)
  // ==========================================

  public async loadBudget(budgetId: string): Promise<void> {
    await this.ensureInitialized();
    await actual.loadBudget(budgetId);
    const budgets = await actual.getBudgets().catch(() => []);
    const matched = budgets.find((b) => b.id === budgetId);
    if (matched?.groupId) {
      this.currentSyncId = matched.groupId;
    }
  }

  public async downloadBudget(
    syncId: string,
    options?: DownloadBudgetOptions,
  ): Promise<void> {
    await this.ensureInitialized();
    return this.downloadBudgetWithRecovery(syncId, options);
  }

  public async getBudgets(): Promise<APIFileEntity[]> {
    await this.ensureInitialized();
    return actual.getBudgets();
  }

  public async importBudget(
    input: string | ArrayBuffer | Uint8Array,
    options?: ImportBudgetOptions,
  ): Promise<{ id: string }> {
    await this.ensureInitialized();
    return actual.importBudget(input, options);
  }

  public async exportBudget(): Promise<Uint8Array> {
    await this.ensureInitialized();
    return actual.exportBudget();
  }

  public async sync(): Promise<void> {
    await this.ensureInitialized();
    try {
      await actual.sync();
    } catch (err) {
      if (isInvalidSchemaSyncError(err) || isNoBudgetLoadedError(err)) {
        const targetSyncId = await this.resolveActiveSyncId();
        if (targetSyncId) {
          if (isNoBudgetLoadedError(err)) {
            logger.warn(
              `Sync failed because no budget is loaded for syncId "${targetSyncId}"; re-downloading/loading budget`,
              err,
            );
            await this.downloadBudgetWithRecovery(targetSyncId);
            return;
          }
          logger.warn(
            `Sync failed with invalid-schema for syncId "${targetSyncId}"; resetting local budget and re-downloading`,
            err,
          );
          await this.resetAndRedownloadBudget(targetSyncId);
          return;
        }
      }
      throw err;
    }
  }

  private async resolveActiveSyncId(): Promise<string | null> {
    if (this.currentSyncId) {
      return this.currentSyncId;
    }
    const budgets = await actual.getBudgets().catch(() => []);
    const localWithGroup = budgets.find((b) => b.id && b.groupId);
    if (localWithGroup?.groupId) {
      return localWithGroup.groupId;
    }
    if (actualConfig.syncId && actualConfig.syncId !== "sync-id") {
      return actualConfig.syncId;
    }
    return null;
  }

  private async downloadBudgetWithRecovery(
    syncId: string,
    options?: DownloadBudgetOptions,
  ): Promise<void> {
    this.currentSyncId = syncId;
    const budgets = await actual.getBudgets().catch(() => []);
    const hadLocalBudget = budgets.some(
      (b) => b.groupId === syncId && Boolean(b.id),
    );

    try {
      await actual.downloadBudget(syncId, options);
      await this.verifyBudgetLoaded(syncId);
    } catch (err) {
      if (hadLocalBudget && isInvalidSchemaSyncError(err)) {
        logger.warn(
          `downloadBudget failed with invalid-schema for local budget "${syncId}"; clearing local cache and re-downloading`,
          err,
        );
        await this.resetAndRedownloadBudget(syncId, options);
        return;
      }
      throw err;
    }
  }

  private async verifyBudgetLoaded(syncId: string): Promise<void> {
    const budgets = await actual.getBudgets().catch(() => []);
    const localBudget = budgets.find(
      (b) => b.groupId === syncId && Boolean(b.id),
    );
    if (localBudget?.id) {
      // @actual-app/api's downloadBudget ignores errors from internal load-budget
      // (such as out-of-sync-migrations), leaving getPrefs() null. loadBudget is a
      // no-op when the budget is already open, and throws the real error otherwise.
      await actual.loadBudget(localBudget.id);
    }
  }

  private async resetAndRedownloadBudget(
    syncId: string,
    options?: DownloadBudgetOptions,
  ): Promise<void> {
    const budgets = await actual.getBudgets().catch(() => []);
    const localBudget = budgets.find(
      (b) => b.groupId === syncId && Boolean(b.id),
    );
    if (!localBudget?.id) {
      await actual.downloadBudget(syncId, options);
      return;
    }

    const initConfig: InitConfig = this.currentInitConfig ?? {
      dataDir: actualConfig.dataDir,
      password: actualConfig.password,
      serverURL: actualConfig.serverURL,
      verbose: actualConfig.verbose,
    };
    const dataDir = initConfig.dataDir ?? actualConfig.dataDir;
    const localBudgetDir = path.join(dataDir, localBudget.id);

    try {
      await actual.shutdown();
    } catch (shutdownErr) {
      logger.warn(
        "Ignoring error while shutting down Actual API before local cache reset:",
        shutdownErr,
      );
    }

    await fs.rm(localBudgetDir, { recursive: true, force: true });

    try {
      await actual.init(initConfig);
      await actual.downloadBudget(syncId, options);
      await this.verifyBudgetLoaded(syncId);
    } catch (err) {
      this.isInitialized = false;
      throw err;
    }
  }

  public async batchBudgetUpdates(func: () => Promise<void>): Promise<void> {
    await this.ensureInitialized();
    this.syncDeferDepth++;
    try {
      await actual.batchBudgetUpdates(func);
    } finally {
      this.syncDeferDepth--;
    }
    await this.syncAfterMutation();
  }

  public async runImport(
    budgetName: string,
    func: () => Promise<void>,
  ): Promise<void> {
    await this.ensureInitialized();
    this.syncDeferDepth++;
    try {
      await actual.runImport(budgetName, func);
    } finally {
      this.syncDeferDepth--;
    }
    await this.syncAfterMutation();
  }

  public async getBudgetMonths(): Promise<string[]> {
    await this.ensureInitialized();
    return actual.getBudgetMonths();
  }

  public async getBudgetMonth(month: string): Promise<BudgetMonthDetail> {
    await this.ensureInitialized();
    return actual.getBudgetMonth(month);
  }

  public async setBudgetAmount(
    month: string,
    categoryId: APICategoryEntity["id"],
    value: number,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.setBudgetAmount(month, categoryId, value);
    await this.syncAfterMutation();
  }

  public async setBudgetCarryover(
    month: string,
    categoryId: APICategoryEntity["id"],
    flag: boolean,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.setBudgetCarryover(month, categoryId, flag);
    await this.syncAfterMutation();
  }

  public async holdBudgetForNextMonth(
    month: string,
    amount: number,
  ): Promise<boolean> {
    await this.ensureInitialized();
    const result = await actual.holdBudgetForNextMonth(month, amount);
    await this.syncAfterMutation();
    return result;
  }

  public async resetBudgetHold(month: string): Promise<void> {
    await this.ensureInitialized();
    await actual.resetBudgetHold(month);
    await this.syncAfterMutation();
  }

  public async getServerVersion(): Promise<ServerVersionResult> {
    await this.ensureInitialized();
    return actual.getServerVersion();
  }

  public async getPreferences(): Promise<SyncedPrefs> {
    await this.ensureInitialized();
    return actual.getPreferences();
  }

  // ==========================================
  // Payee APIs (IPayeeAPI)
  // ==========================================

  public async getPayees(): Promise<APIPayeeEntity[]> {
    await this.ensureInitialized();
    return actual.getPayees();
  }

  public async getCommonPayees(): Promise<APIPayeeEntity[]> {
    await this.ensureInitialized();
    return actual.getCommonPayees();
  }

  public async createPayee(payee: Omit<APIPayeeEntity, "id">): Promise<string> {
    await this.ensureInitialized();
    const result = await actual.createPayee(payee);
    await this.syncAfterMutation();
    return result;
  }

  public async updatePayee(
    id: APIPayeeEntity["id"],
    fields: Partial<APIPayeeEntity>,
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.updatePayee(id, fields);
    await this.syncAfterMutation();
  }

  public async deletePayee(id: APIPayeeEntity["id"]): Promise<void> {
    await this.ensureInitialized();
    return actual.deletePayee(id);
  }

  public async mergePayees(
    targetId: APIPayeeEntity["id"],
    mergeIds: APIPayeeEntity["id"][],
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.mergePayees(targetId, mergeIds);
    await this.syncAfterMutation();
  }

  // ==========================================
  // Tag APIs (ITagAPI)
  // ==========================================

  public async getTags(): Promise<APITagEntity[]> {
    await this.ensureInitialized();
    return actual.getTags();
  }

  public async createTag(tag: Omit<APITagEntity, "id">): Promise<string> {
    await this.ensureInitialized();
    const normalizedTagName = tag.tag.trim();
    if (!normalizedTagName) {
      throw new Error("Tag name is required");
    }

    // Sync first so tags created on other clients are present locally before
    // @actual-app/api generates a new UUID for the same tag name.
    try {
      await this.sync();
    } catch (syncErr) {
      logger.warn(
        "Pre-createTag sync failed; proceeding with local tag lookup:",
        syncErr,
      );
    }

    const normalizedTag: Omit<APITagEntity, "id"> = {
      ...tag,
      tag: normalizedTagName,
    };

    try {
      const id = await actual.createTag(normalizedTag);
      await this.syncAfterMutation();
      return id;
    } catch (err) {
      if (isTagUniqueConstraintError(err)) {
        const existingTags = await actual.getTags().catch(() => []);
        const existing = existingTags.find((t) => t.tag === normalizedTagName);
        if (existing) {
          return existing.id;
        }
      }
      throw err;
    }
  }

  public async updateTag(
    id: APITagEntity["id"],
    fields: Partial<Omit<APITagEntity, "id">>,
  ): Promise<void> {
    await this.ensureInitialized();
    const normalizedFields: Partial<Omit<APITagEntity, "id">> =
      fields.tag !== undefined ? { ...fields, tag: fields.tag.trim() } : fields;
    await actual.updateTag(id, normalizedFields);
    await this.syncAfterMutation();
  }

  public async deleteTag(id: APITagEntity["id"]): Promise<void> {
    await this.ensureInitialized();
    return actual.deleteTag(id);
  }

  // ==========================================
  // Rule APIs (IRuleAPI)
  // ==========================================

  public async getRules(): Promise<RuleEntity[]> {
    await this.ensureInitialized();
    return actual.getRules();
  }

  public async getPayeeRules(id: string): Promise<RuleEntity[]> {
    await this.ensureInitialized();
    return actual.getPayeeRules(id);
  }

  public async createRule(
    rule: Omit<RuleEntity, "id">,
  ): Promise<{ id: string } & NewRuleEntity> {
    await this.ensureInitialized();
    const result = await actual.createRule(rule);
    await this.syncAfterMutation();
    return result;
  }

  public async updateRule(
    rule: RuleEntity,
  ): Promise<{ id: string } & NewRuleEntity> {
    await this.ensureInitialized();
    const result = await actual.updateRule(rule);
    await this.syncAfterMutation();
    return result;
  }

  public async deleteRule(id: RuleEntity["id"]): Promise<boolean> {
    await this.ensureInitialized();
    return actual.deleteRule(id);
  }

  // ==========================================
  // Schedule APIs (IScheduleAPI)
  // ==========================================

  public async getSchedules(): Promise<APIScheduleEntity[]> {
    await this.ensureInitialized();
    return actual.getSchedules();
  }

  public async createSchedule(
    schedule: Omit<APIScheduleEntity, "id">,
  ): Promise<string> {
    await this.ensureInitialized();
    const result = await actual.createSchedule(schedule);
    await this.syncAfterMutation();
    return result;
  }

  public async updateSchedule(
    id: APIScheduleEntity["id"],
    fields: Partial<APIScheduleEntity>,
    resetNextDate?: boolean,
  ): Promise<string> {
    await this.ensureInitialized();
    const result = await actual.updateSchedule(id, fields, resetNextDate);
    await this.syncAfterMutation();
    return result;
  }

  public async deleteSchedule(
    scheduleId: APIScheduleEntity["id"],
  ): Promise<void> {
    await this.ensureInitialized();
    return actual.deleteSchedule(scheduleId);
  }

  // ==========================================
  // Note APIs (INoteAPI)
  // ==========================================

  public async getNote(id: NoteEntity["id"]): Promise<NoteEntity | null> {
    await this.ensureInitialized();
    return actual.getNote(id);
  }

  public async updateNote(
    id: NoteEntity["id"],
    note: NoteEntity["note"],
  ): Promise<void> {
    await this.ensureInitialized();
    await actual.updateNote(id, note);
    await this.syncAfterMutation();
  }

  // ==========================================
  // Bank Sync APIs (IBankSyncAPI)
  // ==========================================

  public async runBankSync(options?: BankSyncOptions): Promise<void> {
    await this.ensureInitialized();
    if (options?.accountId) {
      await actual.runBankSync({ accountId: options.accountId });
    } else {
      await actual.runBankSync();
    }
    await this.syncAfterMutation();
  }

  // ==========================================
  // Query & Utils APIs (IQueryAPI, IUtilsAPI)
  // ==========================================

  public async aqlQuery(query: any): Promise<unknown> {
    await this.ensureInitialized();
    return actual.aqlQuery(query);
  }

  public async runQuery(query: any): Promise<unknown> {
    await this.ensureInitialized();
    return actual.runQuery(query);
  }

  public async getIDByName(
    type: NamedEntityType,
    name: string,
  ): Promise<string> {
    await this.ensureInitialized();
    return actual.getIDByName(type, name);
  }

  public amountToInteger(amount: number): number {
    return actual.utils.amountToInteger(amount);
  }

  public integerToAmount(amount: number): number {
    return actual.utils.integerToAmount(amount);
  }

  // ==========================================
  // Modular Sub-API Accessors
  // ==========================================

  public readonly accounts: IAccountAPI = {
    getAccounts: () => this.getAccounts(),
    createAccount: (account, initialBalance) =>
      this.createAccount(account, initialBalance),
    updateAccount: (id, fields) => this.updateAccount(id, fields),
    closeAccount: (id, transferAccountId, transferCategoryId) =>
      this.closeAccount(id, transferAccountId, transferCategoryId),
    reopenAccount: (id) => this.reopenAccount(id),
    deleteAccount: (id) => this.deleteAccount(id),
    getAccountBalance: (id, cutoff) => this.getAccountBalance(id, cutoff),
  };

  public readonly transactions: ITransactionAPI = {
    getTransactions: (accountId, startDate, endDate) =>
      this.getTransactions(accountId, startDate, endDate),
    addTransactions: (accountId, transactions, options) =>
      this.addTransactions(accountId, transactions, options),
    importTransactions: (accountId, transactions, opts) =>
      this.importTransactions(accountId, transactions, opts),
    updateTransaction: (id, fields) => this.updateTransaction(id, fields),
    deleteTransaction: (id) => this.deleteTransaction(id),
  };

  public readonly categories: ICategoryAPI = {
    getCategories: (options) => this.getCategories(options),
    createCategory: (category) => this.createCategory(category),
    updateCategory: (id, fields) => this.updateCategory(id, fields),
    deleteCategory: (id, transferCategoryId) =>
      this.deleteCategory(id, transferCategoryId),
    getCategoryGroups: (options) => this.getCategoryGroups(options),
    createCategoryGroup: (group) => this.createCategoryGroup(group),
    updateCategoryGroup: (id, fields) => this.updateCategoryGroup(id, fields),
    deleteCategoryGroup: (id, transferCategoryId) =>
      this.deleteCategoryGroup(id, transferCategoryId),
  };

  public readonly budgets: IBudgetAPI = {
    loadBudget: (budgetId) => this.loadBudget(budgetId),
    downloadBudget: (syncId, options) => this.downloadBudget(syncId, options),
    getBudgets: () => this.getBudgets(),
    importBudget: (input, options) => this.importBudget(input, options),
    exportBudget: () => this.exportBudget(),
    sync: () => this.sync(),
    batchBudgetUpdates: (func) => this.batchBudgetUpdates(func),
    runImport: (budgetName, func) => this.runImport(budgetName, func),
    getBudgetMonths: () => this.getBudgetMonths(),
    getBudgetMonth: (month) => this.getBudgetMonth(month),
    setBudgetAmount: (month, categoryId, value) =>
      this.setBudgetAmount(month, categoryId, value),
    setBudgetCarryover: (month, categoryId, flag) =>
      this.setBudgetCarryover(month, categoryId, flag),
    holdBudgetForNextMonth: (month, amount) =>
      this.holdBudgetForNextMonth(month, amount),
    resetBudgetHold: (month) => this.resetBudgetHold(month),
    getServerVersion: () => this.getServerVersion(),
    getPreferences: () => this.getPreferences(),
  };

  public readonly payees: IPayeeAPI = {
    getPayees: () => this.getPayees(),
    getCommonPayees: () => this.getCommonPayees(),
    createPayee: (payee) => this.createPayee(payee),
    updatePayee: (id, fields) => this.updatePayee(id, fields),
    deletePayee: (id) => this.deletePayee(id),
    mergePayees: (targetId, mergeIds) => this.mergePayees(targetId, mergeIds),
  };

  public readonly tags: ITagAPI = {
    getTags: () => this.getTags(),
    createTag: (tag) => this.createTag(tag),
    updateTag: (id, fields) => this.updateTag(id, fields),
    deleteTag: (id) => this.deleteTag(id),
  };

  public readonly rules: IRuleAPI = {
    getRules: () => this.getRules(),
    getPayeeRules: (id) => this.getPayeeRules(id),
    createRule: (rule) => this.createRule(rule),
    updateRule: (rule) => this.updateRule(rule),
    deleteRule: (id) => this.deleteRule(id),
  };

  public readonly schedules: IScheduleAPI = {
    getSchedules: () => this.getSchedules(),
    createSchedule: (schedule) => this.createSchedule(schedule),
    updateSchedule: (id, fields, resetNextDate) =>
      this.updateSchedule(id, fields, resetNextDate),
    deleteSchedule: (scheduleId) => this.deleteSchedule(scheduleId),
  };

  public readonly notes: INoteAPI = {
    getNote: (id) => this.getNote(id),
    updateNote: (id, note) => this.updateNote(id, note),
  };

  public readonly bankSync: IBankSyncAPI = {
    runBankSync: (options) => this.runBankSync(options),
  };

  public readonly query: IQueryAPI = {
    aqlQuery: (query) => this.aqlQuery(query),
    runQuery: (query) => this.runQuery(query),
    getIDByName: (type, name) => this.getIDByName(type, name),
  };

  public readonly utils: IUtilsAPI = {
    amountToInteger: (amount) => this.amountToInteger(amount),
    integerToAmount: (amount) => this.integerToAmount(amount),
  };
}

export function isTagUniqueConstraintError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const e = err as {
    message?: unknown;
    meta?: { error?: { message?: unknown } };
  };
  const msg = typeof e.message === "string" ? e.message : "";
  const metaMsg =
    typeof e.meta?.error?.message === "string" ? e.meta.error.message : "";
  return (
    msg.includes("UNIQUE constraint failed: tags.tag") ||
    metaMsg.includes("UNIQUE constraint failed: tags.tag")
  );
}

export function isNoBudgetLoadedError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const msg = (err as { message?: unknown }).message;
  return (
    typeof msg === "string" &&
    (msg.includes("getPrefs(...)") ||
      msg.includes("No budget file is open") ||
      msg.includes("No budget is open"))
  );
}

export function isInvalidSchemaSyncError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const e = err as { code?: unknown; reason?: unknown; message?: unknown };
  return (
    e.code === "invalid-schema" ||
    e.reason === "invalid-schema" ||
    (typeof e.message === "string" && e.message.includes("invalid-schema")) ||
    isTagUniqueConstraintError(err)
  );
}

export const actualAPI = Actual.getInstance();
export default actualAPI;
