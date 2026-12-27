import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import actual from "@actual-app/api";
import { patchActualApiContent } from "../scripts/patch-actual-api.mjs";
import {
  Actual,
  isInvalidSchemaSyncError,
  isNoBudgetLoadedError,
  isTagUniqueConstraintError,
} from "../dist/actual/index.js";

test("isTagUniqueConstraintError detects direct and nested SyncError messages", () => {
  assert.equal(
    isTagUniqueConstraintError(
      new Error("UNIQUE constraint failed: tags.tag"),
    ),
    true,
  );
  assert.equal(
    isTagUniqueConstraintError({
      reason: "invalid-schema",
      meta: { error: { message: "UNIQUE constraint failed: tags.tag" } },
    }),
    true,
  );
  assert.equal(isTagUniqueConstraintError(new Error("other error")), false);
  assert.equal(isTagUniqueConstraintError(null), false);
});

test("isInvalidSchemaSyncError detects code, reason, message, and tag constraint", () => {
  assert.equal(isInvalidSchemaSyncError({ code: "invalid-schema" }), true);
  assert.equal(isInvalidSchemaSyncError({ reason: "invalid-schema" }), true);
  assert.equal(
    isInvalidSchemaSyncError(new Error("SyncError: invalid-schema")),
    true,
  );
  assert.equal(
    isInvalidSchemaSyncError({
      meta: { error: { message: "UNIQUE constraint failed: tags.tag" } },
    }),
    true,
  );
  assert.equal(isInvalidSchemaSyncError(new Error("network-failure")), false);
});

test("createTag syncs first, trims tag name, and falls back to existing tag on unique constraint", async (t) => {
  const instance = Actual.getInstance();
  (instance as unknown as { isInitialized: boolean }).isInitialized = true;

  const calls: string[] = [];

  t.mock.method(actual, "sync", async () => {
    calls.push("sync");
  });
  t.mock.method(actual, "createTag", async (tag: { tag: string }) => {
    calls.push(`createTag:${tag.tag}`);
    const err = new Error("UNIQUE constraint failed: tags.tag");
    throw err;
  });
  t.mock.method(actual, "getTags", async () => {
    calls.push("getTags");
    return [{ id: "tag-123", tag: "groceries" }];
  });

  const id = await instance.createTag({ tag: "  groceries  " });
  assert.equal(id, "tag-123");
  assert.deepEqual(calls, ["sync", "createTag:groceries", "getTags"]);
});

test("createTag rejects empty/whitespace-only tag names", async () => {
  const instance = Actual.getInstance();
  (instance as unknown as { isInitialized: boolean }).isInitialized = true;

  await assert.rejects(
    () => instance.createTag({ tag: "   " }),
    /Tag name is required/,
  );
});

test("sync recovers from invalid-schema by clearing local budget cache and re-downloading", async (t) => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "actual-test-"));
  const localBudgetDir = path.join(tmpDir, "local-budget-id");
  await fs.mkdir(localBudgetDir, { recursive: true });
  await fs.writeFile(path.join(localBudgetDir, "db.sqlite"), "stale");

  t.after(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  const instance = Actual.getInstance();
  const internalState = instance as unknown as {
    isInitialized: boolean;
    currentInitConfig: { dataDir: string };
    currentSyncId: string | null;
  };
  internalState.isInitialized = true;
  internalState.currentInitConfig = { dataDir: tmpDir };
  internalState.currentSyncId = "sync-123";

  const calls: string[] = [];

  t.mock.method(actual, "sync", async () => {
    calls.push("sync");
    const err = Object.assign(new Error('We had an unknown problem opening "local-budget-id".'), {
      code: "invalid-schema",
    });
    throw err;
  });
  t.mock.method(actual, "getBudgets", async () => {
    calls.push("getBudgets");
    return [{ id: "local-budget-id", groupId: "sync-123", name: "Test" }];
  });
  t.mock.method(actual, "shutdown", async () => {
    calls.push("shutdown");
  });
  t.mock.method(actual, "init", async () => {
    calls.push("init");
    return {} as never;
  });
  t.mock.method(actual, "downloadBudget", async (syncId: string) => {
    calls.push(`downloadBudget:${syncId}`);
  });
  t.mock.method(actual, "loadBudget", async (id: string) => {
    calls.push(`loadBudget:${id}`);
  });

  await instance.sync();

  assert.deepEqual(calls, [
    "sync",
    "getBudgets",
    "shutdown",
    "init",
    "downloadBudget:sync-123",
    "getBudgets",
    "loadBudget:local-budget-id",
  ]);
  await assert.rejects(() => fs.stat(localBudgetDir));
});

test("isNoBudgetLoadedError detects null getPrefs destructuring errors", () => {
  assert.equal(
    isNoBudgetLoadedError(
      new TypeError(
        "Cannot destructure property 'id' of 'getPrefs(...)' as it is null.",
      ),
    ),
    true,
  );
  assert.equal(isNoBudgetLoadedError(new Error("network-failure")), false);
  assert.equal(isNoBudgetLoadedError(null), false);
});

test("downloadBudget throws when internal load-budget silently fails (e.g. out-of-sync-migrations)", async (t) => {
  const instance = Actual.getInstance();
  (instance as unknown as { isInitialized: boolean }).isInitialized = true;

  t.mock.method(actual, "getBudgets", async () => [
    { id: "local-budget-id", groupId: "sync-123", name: "Test" },
  ]);
  t.mock.method(actual, "downloadBudget", async () => {
    // @actual-app/api downloadBudget resolves even when internal load-budget fails
  });
  t.mock.method(actual, "loadBudget", async () => {
    throw Object.assign(
      new Error("This budget cannot be loaded with this version of the app."),
      { code: "out-of-sync-migrations" },
    );
  });

  await assert.rejects(
    () => instance.downloadBudget("sync-123"),
    /cannot be loaded with this version/,
  );
});

test("sync recovers from no-budget-loaded error by re-downloading and verifying load", async (t) => {
  const instance = Actual.getInstance();
  const internalState = instance as unknown as {
    isInitialized: boolean;
    currentSyncId: string | null;
  };
  internalState.isInitialized = true;
  internalState.currentSyncId = "sync-123";

  const calls: string[] = [];

  t.mock.method(actual, "sync", async () => {
    calls.push("sync");
    throw new TypeError(
      "Cannot destructure property 'id' of 'getPrefs(...)' as it is null.",
    );
  });
  t.mock.method(actual, "getBudgets", async () => {
    calls.push("getBudgets");
    return [{ id: "local-budget-id", groupId: "sync-123", name: "Test" }];
  });
  t.mock.method(actual, "downloadBudget", async (syncId: string) => {
    calls.push(`downloadBudget:${syncId}`);
  });
  t.mock.method(actual, "loadBudget", async (id: string) => {
    calls.push(`loadBudget:${id}`);
  });

  await instance.sync();

  assert.deepEqual(calls, [
    "sync",
    "getBudgets",
    "downloadBudget:sync-123",
    "getBudgets",
    "loadBudget:local-budget-id",
  ]);
});

test("patchActualApiContent patches apply() idempotently to ignore duplicate tags.tag sync errors", () => {
  const sample = [
    "\t\t\trunQuery$1(cache(query.sql), query.params);",
    "\t\t} catch (error) {",
    "\t\t\tif (deferUnknownSchema && isMissingSchemaError(error)) {",
    "\t\t\t\tdeferMessage(msg);",
    "\t\t\t\treturn false;",
    "\t\t\t}",
    '\t\t\tthrow new SyncError("invalid-schema", {',
    "\t\t\t\terror: { message: error.message }",
    "\t\t\t});",
    "\t\t}",
  ].join("\n");

  const first = patchActualApiContent(sample);
  assert.equal(first.status, "patched");
  assert.match(first.content, /ignore-duplicate-tag-sync/);
  assert.match(first.content, /UNIQUE constraint failed: tags\.tag/);

  const second = patchActualApiContent(first.content);
  assert.equal(second.status, "already-patched");
  assert.equal(second.content, first.content);
});

test("local @actual-app/api/dist/index.js has the duplicate tags.tag sync patch applied", async () => {
  const apiDistPath = path.resolve(
    process.cwd(),
    "node_modules",
    "@actual-app",
    "api",
    "dist",
    "index.js",
  );
  const content = await fs.readFile(apiDistPath, "utf8");
  const result = patchActualApiContent(content);
  assert.equal(result.status, "already-patched");
});
