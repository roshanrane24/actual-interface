import type { Query } from "@actual-app/core/shared/query";

export type NamedEntityType =
  "accounts" | "schedules" | "categories" | "payees";

export interface IQueryAPI {
  /** Executes an Actual Query Language (AQL) query. */
  aqlQuery(query: Query | any): Promise<unknown>;

  /**
   * Runs a query against Actual's database.
   * @deprecated Please use `aqlQuery` instead.
   */
  runQuery(query: Query | any): Promise<unknown>;

  /** Resolves an entity's internal ID by its name and type. */
  getIDByName(type: NamedEntityType, name: string): Promise<string>;
}

export interface IUtilsAPI {
  /** Converts a decimal amount (e.g. 12.34) to an integer in cents (1234). */
  amountToInteger(amount: number): number;

  /** Converts an integer amount in cents (1234) to a decimal number (12.34). */
  integerToAmount(amount: number): number;
}
