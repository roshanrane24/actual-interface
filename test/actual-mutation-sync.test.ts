import test from "node:test";
import assert from "node:assert/strict";
import actual from "@actual-app/api";
import { Actual } from "../dist/actual/index.js";

function getInitializedInstance(): Actual {
  const instance = Actual.getInstance();
  (
    instance as unknown as { isInitialized: boolean; syncDeferDepth: number }
  ).isInitialized = true;
  (
    instance as unknown as { isInitialized: boolean; syncDeferDepth: number }
  ).syncDeferDepth = 0;
  return instance;
}

test("addition, creation, import, set, and update operations call sync() after mutating", async (t) => {
  const instance = getInitializedInstance();

  const cases: Array<{
    name: string;
    actualMethod: keyof typeof actual;
    returnValue?: unknown;
    invoke: () => Promise<unknown>;
    expectedResult?: unknown;
  }> = [
    {
      name: "createAccount",
      actualMethod: "createAccount",
      returnValue: "acc-1",
      invoke: () => instance.createAccount({ name: "Checking" }),
      expectedResult: "acc-1",
    },
    {
      name: "updateAccount",
      actualMethod: "updateAccount",
      invoke: () => instance.updateAccount("acc-1", { name: "Savings" }),
    },
    {
      name: "closeAccount",
      actualMethod: "closeAccount",
      invoke: () => instance.closeAccount("acc-1"),
    },
    {
      name: "reopenAccount",
      actualMethod: "reopenAccount",
      invoke: () => instance.reopenAccount("acc-1"),
    },
    {
      name: "addTransactions",
      actualMethod: "addTransactions",
      returnValue: "ok",
      invoke: () =>
        instance.addTransactions("acc-1", [
          { date: "2026-01-01", amount: -1000 },
        ]),
      expectedResult: "ok",
    },
    {
      name: "importTransactions",
      actualMethod: "importTransactions",
      returnValue: { added: ["tx-1"], updated: [], errors: [] },
      invoke: () =>
        instance.importTransactions("acc-1", [
          { account: "acc-1", date: "2026-01-01", amount: -1000 },
        ]),
      expectedResult: { added: ["tx-1"], updated: [], errors: [] },
    },
    {
      name: "updateTransaction",
      actualMethod: "updateTransaction",
      returnValue: [],
      invoke: () => instance.updateTransaction("tx-1", { notes: "updated" }),
      expectedResult: [],
    },
    {
      name: "createCategory",
      actualMethod: "createCategory",
      returnValue: "cat-1",
      invoke: () =>
        instance.createCategory({ name: "Food", group_id: "grp-1" }),
      expectedResult: "cat-1",
    },
    {
      name: "updateCategory",
      actualMethod: "updateCategory",
      invoke: () => instance.updateCategory("cat-1", { name: "Groceries" }),
    },
    {
      name: "createCategoryGroup",
      actualMethod: "createCategoryGroup",
      returnValue: "grp-1",
      invoke: () => instance.createCategoryGroup({ name: "Living" }),
      expectedResult: "grp-1",
    },
    {
      name: "updateCategoryGroup",
      actualMethod: "updateCategoryGroup",
      invoke: () =>
        instance.updateCategoryGroup("grp-1", { name: "Essentials" }),
    },
    {
      name: "setBudgetAmount",
      actualMethod: "setBudgetAmount",
      invoke: () => instance.setBudgetAmount("2026-01", "cat-1", 50000),
    },
    {
      name: "setBudgetCarryover",
      actualMethod: "setBudgetCarryover",
      invoke: () => instance.setBudgetCarryover("2026-01", "cat-1", true),
    },
    {
      name: "holdBudgetForNextMonth",
      actualMethod: "holdBudgetForNextMonth",
      returnValue: true,
      invoke: () => instance.holdBudgetForNextMonth("2026-01", 10000),
      expectedResult: true,
    },
    {
      name: "resetBudgetHold",
      actualMethod: "resetBudgetHold",
      invoke: () => instance.resetBudgetHold("2026-01"),
    },
    {
      name: "createPayee",
      actualMethod: "createPayee",
      returnValue: "payee-1",
      invoke: () => instance.createPayee({ name: "Coffee Shop" }),
      expectedResult: "payee-1",
    },
    {
      name: "updatePayee",
      actualMethod: "updatePayee",
      invoke: () => instance.updatePayee("payee-1", { name: "Bakery" }),
    },
    {
      name: "mergePayees",
      actualMethod: "mergePayees",
      invoke: () => instance.mergePayees("payee-1", ["payee-2"]),
    },
    {
      name: "updateTag",
      actualMethod: "updateTag",
      invoke: () => instance.updateTag("tag-1", { tag: "  food  " }),
    },
    {
      name: "createRule",
      actualMethod: "createRule",
      returnValue: { id: "rule-1", stage: "pre", conditionsOp: "and", conditions: [], actions: [] },
      invoke: () =>
        instance.createRule({
          stage: "pre",
          conditionsOp: "and",
          conditions: [],
          actions: [],
        }),
      expectedResult: {
        id: "rule-1",
        stage: "pre",
        conditionsOp: "and",
        conditions: [],
        actions: [],
      },
    },
    {
      name: "updateRule",
      actualMethod: "updateRule",
      returnValue: { id: "rule-1", stage: "pre", conditionsOp: "and", conditions: [], actions: [] },
      invoke: () =>
        instance.updateRule({
          id: "rule-1",
          stage: "pre",
          conditionsOp: "and",
          conditions: [],
          actions: [],
        }),
      expectedResult: {
        id: "rule-1",
        stage: "pre",
        conditionsOp: "and",
        conditions: [],
        actions: [],
      },
    },
    {
      name: "createSchedule",
      actualMethod: "createSchedule",
      returnValue: "sched-1",
      invoke: () =>
        instance.createSchedule({
          date: "2026-01-01",
          posts_transaction: false,
        }),
      expectedResult: "sched-1",
    },
    {
      name: "updateSchedule",
      actualMethod: "updateSchedule",
      returnValue: "sched-1",
      invoke: () =>
        instance.updateSchedule("sched-1", { posts_transaction: true }),
      expectedResult: "sched-1",
    },
    {
      name: "updateNote",
      actualMethod: "updateNote",
      invoke: () => instance.updateNote("note-1", "hello"),
    },
    {
      name: "runBankSync",
      actualMethod: "runBankSync",
      returnValue: { added: [], updated: [] },
      invoke: () => instance.runBankSync({ accountId: "acc-1" }),
    },
  ];

  for (const tc of cases) {
    await t.test(tc.name, async (st) => {
      const calls: string[] = [];
      st.mock.method(actual, tc.actualMethod, async () => {
        calls.push(tc.name);
        return tc.returnValue as never;
      });
      st.mock.method(actual, "sync", async () => {
        calls.push("sync");
      });

      const result = await tc.invoke();
      if (tc.expectedResult !== undefined) {
        assert.deepEqual(result, tc.expectedResult);
      }
      assert.deepEqual(calls, [tc.name, "sync"]);
    });
  }
});

test("createTag syncs before and after creating a new tag", async (t) => {
  const instance = getInitializedInstance();
  const calls: string[] = [];

  t.mock.method(actual, "sync", async () => {
    calls.push("sync");
  });
  t.mock.method(actual, "createTag", async (tag: { tag: string }) => {
    calls.push(`createTag:${tag.tag}`);
    return "tag-new";
  });

  const id = await instance.createTag({ tag: "  groceries  " });
  assert.equal(id, "tag-new");
  assert.deepEqual(calls, ["sync", "createTag:groceries", "sync"]);
});

test("batchBudgetUpdates defers inner syncs and syncs once after completion", async (t) => {
  const instance = getInitializedInstance();
  const calls: string[] = [];

  t.mock.method(actual, "batchBudgetUpdates", async (fn: () => Promise<void>) => {
    calls.push("batchBudgetUpdates:start");
    await fn();
    calls.push("batchBudgetUpdates:end");
  });
  t.mock.method(actual, "setBudgetAmount", async () => {
    calls.push("setBudgetAmount");
  });
  t.mock.method(actual, "setBudgetCarryover", async () => {
    calls.push("setBudgetCarryover");
  });
  t.mock.method(actual, "sync", async () => {
    calls.push("sync");
  });

  await instance.batchBudgetUpdates(async () => {
    await instance.setBudgetAmount("2026-01", "cat-1", 1000);
    await instance.setBudgetCarryover("2026-01", "cat-1", true);
  });

  assert.deepEqual(calls, [
    "batchBudgetUpdates:start",
    "setBudgetAmount",
    "setBudgetCarryover",
    "batchBudgetUpdates:end",
    "sync",
  ]);
});

test("runImport defers inner syncs, syncs once on success, and restores depth on error", async (t) => {
  const instance = getInitializedInstance();
  const calls: string[] = [];

  t.mock.method(
    actual,
    "runImport",
    async (_name: string, fn: () => Promise<void>) => {
      calls.push("runImport:start");
      await fn();
      calls.push("runImport:end");
    },
  );
  t.mock.method(actual, "createCategory", async () => {
    calls.push("createCategory");
    return "cat-1";
  });
  t.mock.method(actual, "sync", async () => {
    calls.push("sync");
  });

  await instance.runImport("Test Budget", async () => {
    await instance.createCategory({ name: "Imported", group_id: "grp-1" });
  });

  assert.deepEqual(calls, [
    "runImport:start",
    "createCategory",
    "runImport:end",
    "sync",
  ]);

  calls.length = 0;
  await assert.rejects(
    () =>
      instance.runImport("Failing Import", async () => {
        throw new Error("import failed");
      }),
    /import failed/,
  );
  assert.deepEqual(calls, ["runImport:start"]);

  // Verify syncDeferDepth was restored so subsequent mutations still sync.
  calls.length = 0;
  await instance.createCategory({ name: "After Error", group_id: "grp-1" });
  assert.deepEqual(calls, ["createCategory", "sync"]);
});

test("read operations do not trigger sync()", async (t) => {
  const instance = getInitializedInstance();
  let syncCalls = 0;

  t.mock.method(actual, "sync", async () => {
    syncCalls++;
  });
  t.mock.method(actual, "getAccounts", async () => []);
  t.mock.method(actual, "getTransactions", async () => []);
  t.mock.method(actual, "getTags", async () => []);

  await instance.getAccounts();
  await instance.getTransactions("acc-1", "2026-01-01", "2026-01-31");
  await instance.getTags();

  assert.equal(syncCalls, 0);
});
