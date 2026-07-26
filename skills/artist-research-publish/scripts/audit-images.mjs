import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  fail,
  parseArgs,
  readJsonl,
  requireArg,
  resolveProjectRoot,
  writeJsonAtomic,
} from "./lib.mjs";

function sniffMime(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  if (buffer.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/)) return "image/gif";
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return "application/octet-stream";
}

try {
  const args = parseArgs(process.argv.slice(2));
  const root = resolveProjectRoot(requireArg(args, "project"));
  const records = readJsonl(path.join(root, "data/images.jsonl"));
  const results = [];
  const errors = [];
  const warnings = [];
  const hashes = new Map();

  for (const image of records) {
    const result = {
      id: image.id,
      local_path: image.local_path || null,
      exists: false,
      bytes: null,
      sha256: null,
      detected_mime_type: null,
      issues: [],
    };
    if (image.archive_status !== "downloaded") {
      result.issues.push(`archive_status=${image.archive_status || "missing"}`);
      results.push(result);
      continue;
    }
    if (!image.local_path) {
      result.issues.push("downloaded record has no local_path");
      errors.push(`${image.id}: downloaded record has no local_path`);
      results.push(result);
      continue;
    }
    const filePath = path.resolve(root, image.local_path);
    if (!filePath.startsWith(`${root}${path.sep}`)) {
      result.issues.push("local_path escapes project root");
      errors.push(`${image.id}: local_path escapes project root`);
      results.push(result);
      continue;
    }
    if (!fs.existsSync(filePath)) {
      result.issues.push("file missing");
      errors.push(`${image.id}: file missing at ${image.local_path}`);
      results.push(result);
      continue;
    }
    const buffer = fs.readFileSync(filePath);
    result.exists = true;
    result.bytes = buffer.byteLength;
    result.sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
    result.detected_mime_type = sniffMime(buffer);

    if (image.bytes && Number(image.bytes) !== result.bytes) {
      result.issues.push(`byte mismatch: record=${image.bytes} actual=${result.bytes}`);
      warnings.push(`${image.id}: byte count mismatch`);
    }
    if (image.sha256 && image.sha256 !== result.sha256) {
      result.issues.push("sha256 mismatch");
      errors.push(`${image.id}: sha256 mismatch`);
    }
    if (image.mime_type && image.mime_type !== result.detected_mime_type) {
      result.issues.push(
        `MIME mismatch: record=${image.mime_type} detected=${result.detected_mime_type}`,
      );
      warnings.push(`${image.id}: MIME type mismatch`);
    }
    if (result.detected_mime_type === "application/octet-stream") {
      warnings.push(`${image.id}: unknown image signature`);
    }
    if (!hashes.has(result.sha256)) hashes.set(result.sha256, []);
    hashes.get(result.sha256).push(image.id);
    results.push(result);
  }

  const duplicates = [...hashes.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([sha256, ids]) => ({sha256, ids}));
  const report = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    counts: {
      records: records.length,
      existing: results.filter((result) => result.exists).length,
      missing: results.filter((result) => !result.exists).length,
      duplicate_groups: duplicates.length,
    },
    duplicates,
    errors,
    warnings,
    results,
  };

  if (!args["dry-run"]) {
    writeJsonAtomic(path.join(root, "generated/image-audit.json"), report);
  }
  console.log(JSON.stringify({ok: errors.length === 0, ...report.counts, errors, warnings}, null, 2));
  if (errors.length > 0 || (args.strict && warnings.length > 0)) process.exitCode = 1;
} catch (error) {
  fail(error);
}
