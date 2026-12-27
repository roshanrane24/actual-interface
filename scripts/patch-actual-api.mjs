import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MARKER = '/* actual-interface: ignore-duplicate-tag-sync */';

const TARGET_SNIPPET = [
  "\t\t} catch (error) {",
  "\t\t\tif (deferUnknownSchema && isMissingSchemaError(error)) {",
  "\t\t\t\tdeferMessage(msg);",
  "\t\t\t\treturn false;",
  "\t\t\t}",
  '\t\t\tthrow new SyncError("invalid-schema", {',
].join("\n");

const PATCHED_SNIPPET = [
  "\t\t} catch (error) {",
  "\t\t\tif (deferUnknownSchema && isMissingSchemaError(error)) {",
  "\t\t\t\tdeferMessage(msg);",
  "\t\t\t\treturn false;",
  "\t\t\t}",
  `\t\t\t${MARKER}`,
  '\t\t\tif (dataset === "tags" && column === "tag" && typeof error?.message === "string" && error.message.includes("UNIQUE constraint failed: tags.tag")) {',
  '\t\t\t\tlogger.warn("Ignoring duplicate tag sync message:", row, value);',
  "\t\t\t\treturn true;",
  "\t\t\t}",
  '\t\t\tthrow new SyncError("invalid-schema", {',
].join("\n");

export function patchActualApiContent(content) {
  if (content.includes(MARKER)) {
    return { status: "already-patched", content };
  }

  const index = content.indexOf(TARGET_SNIPPET);
  if (index === -1) {
    return { status: "target-not-found", content };
  }

  const secondIndex = content.indexOf(
    TARGET_SNIPPET,
    index + TARGET_SNIPPET.length,
  );
  if (secondIndex !== -1) {
    return { status: "ambiguous-target", content };
  }

  const updated =
    content.slice(0, index) +
    PATCHED_SNIPPET +
    content.slice(index + TARGET_SNIPPET.length);

  return { status: "patched", content: updated };
}

export function patchActualApiFile(targetPath) {
  if (!fs.existsSync(targetPath)) {
    return "missing-file";
  }

  const original = fs.readFileSync(targetPath, "utf8");
  const result = patchActualApiContent(original);

  if (result.status === "patched") {
    fs.writeFileSync(targetPath, result.content, "utf8");
  }

  return result.status;
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const repoRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
  );
  const apiDistPath = path.join(
    repoRoot,
    "node_modules",
    "@actual-app",
    "api",
    "dist",
    "index.js",
  );
  const status = patchActualApiFile(apiDistPath);
  if (status === "patched") {
    console.log("Patched @actual-app/api/dist/index.js for duplicate tags.tag sync messages.");
  } else if (status === "already-patched") {
    console.log("@actual-app/api/dist/index.js already patched for duplicate tags.tag sync messages.");
  } else {
    console.warn(`Skipped @actual-app/api patch (status: ${status}).`);
  }
}
