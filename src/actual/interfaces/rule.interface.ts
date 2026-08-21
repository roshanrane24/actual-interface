import type { RuleEntity, NewRuleEntity } from "@actual-app/core/types/models";

export type { RuleEntity, NewRuleEntity };

export interface IRuleAPI {
  /** Returns all rules. */
  getRules(): Promise<RuleEntity[]>;

  /** Returns rules associated with a specific payee. */
  getPayeeRules(payeeId: string): Promise<RuleEntity[]>;

  /** Creates a new rule and returns it. */
  createRule(
    rule: Omit<RuleEntity, "id">,
  ): Promise<{ id: string } & NewRuleEntity>;

  /** Updates an existing rule and returns it. */
  updateRule(rule: RuleEntity): Promise<{ id: string } & NewRuleEntity>;

  /** Deletes a rule by ID. Returns boolean indicating success. */
  deleteRule(id: RuleEntity["id"]): Promise<boolean>;
}
