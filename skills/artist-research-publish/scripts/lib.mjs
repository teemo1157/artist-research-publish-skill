import fs from "node:fs";
import path from "node:path";

export const STAGES = [
  "preflight",
  "research",
  "images",
  "outputs",
  "references",
  "directions",
  "prototype",
  "figma",
  "publish",
];

export const STAGE_STATUSES = [
  "pending",
  "in_progress",
  "awaiting_user",
  "complete",
  "blocked",
  "not_requested",
];

export function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) {
      throw new Error(`Unexpected positional argument: ${token}`);
    }
    const key = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      index += 1;
    }
  }
  return args;
}

export function requireArg(args, key) {
  const value = args[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Missing required argument --${key}`);
  }
  return value.trim();
}

export function resolveProjectRoot(value) {
  const root = path.resolve(value);
  if (!path.isAbsolute(root)) {
    throw new Error("Project root must be an absolute path");
  }
  return root;
}

export function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function readJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf8").trim();
  if (!raw) return [];
  return raw.split(/\r?\n/).map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new Error(`${filePath}:${index + 1}: ${error.message}`);
    }
  });
}

export function writeTextAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const temporary = path.join(
    path.dirname(filePath),
    `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`,
  );
  fs.writeFileSync(temporary, content, "utf8");
  fs.renameSync(temporary, filePath);
}

export function writeJsonAtomic(filePath, value) {
  writeTextAtomic(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

export function slugify(value) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

export function tsvCell(value) {
  if (Array.isArray(value)) value = value.join(" | ");
  if (value && typeof value === "object") value = JSON.stringify(value);
  return String(value ?? "")
    .replace(/\t/g, " ")
    .replace(/\r?\n/g, " ")
    .trim();
}

export function toTsv(headers, rows) {
  return [
    headers.join("\t"),
    ...rows.map((row) => headers.map((header) => tsvCell(row[header])).join("\t")),
    "",
  ].join("\n");
}

export function deepMerge(base, override) {
  if (
    !base ||
    !override ||
    typeof base !== "object" ||
    typeof override !== "object" ||
    Array.isArray(base) ||
    Array.isArray(override)
  ) {
    return override === undefined ? base : override;
  }
  const merged = {...base};
  for (const [key, value] of Object.entries(override)) {
    merged[key] = key in merged ? deepMerge(merged[key], value) : value;
  }
  return merged;
}

export function walkFiles(root, ignoredDirectories = new Set()) {
  const files = [];
  const stack = [root];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, {withFileTypes: true})) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!ignoredDirectories.has(entry.name)) stack.push(fullPath);
      } else if (entry.isFile()) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

export function isMissing(value) {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function fail(error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(JSON.stringify({ok: false, error: message}, null, 2));
  process.exitCode = 1;
}
