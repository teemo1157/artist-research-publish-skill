import fs from "node:fs";
import path from "node:path";
import {
  fail,
  parseArgs,
  readJson,
  readJsonl,
  requireArg,
  resolveProjectRoot,
  walkFiles,
  writeJsonAtomic,
} from "./lib.mjs";

const IGNORED_DIRECTORIES = new Set([".git", "node_modules", "dist", ".vercel"]);
const SECRET_PATTERNS = [
  {name: "GitHub token", pattern: /\b(?:ghp|gho|ghu|ghs|github_pat)_[A-Za-z0-9_]{20,}\b/},
  {name: "Private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/},
  {name: "AWS access key", pattern: /\bAKIA[0-9A-Z]{16}\b/},
  {name: "Vercel token", pattern: /\bvercel(?:_token)?\s*[:=]\s*["']?[A-Za-z0-9_-]{20,}/i},
];

try {
  const args = parseArgs(process.argv.slice(2));
  const root = resolveProjectRoot(requireArg(args, "project"));
  const project = readJson(path.join(root, "project.json"));
  const state = readJson(path.join(root, "state.json"));
  const images = readJsonl(path.join(root, "data/images.jsonl"));
  const errors = [];
  const warnings = [];
  const files = walkFiles(root, IGNORED_DIRECTORIES);

  for (const filePath of files) {
    const relative = path.relative(root, filePath);
    const basename = path.basename(filePath);
    const stat = fs.statSync(filePath);
    if (
      (basename === ".env" || (basename.startsWith(".env.") && basename !== ".env.example")) &&
      !relative.startsWith(`run${path.sep}`)
    ) {
      errors.push(`Environment file must not be published: ${relative}`);
    }
    if (/^(?:id_rsa|id_ed25519|.*\.pem|.*\.key)$/i.test(basename)) {
      errors.push(`Possible private key file: ${relative}`);
    }
    if (stat.size > 95 * 1024 * 1024) {
      errors.push(`File exceeds 95 MiB: ${relative}`);
    } else if (stat.size > 25 * 1024 * 1024) {
      warnings.push(`Large file over 25 MiB: ${relative}`);
    }
    if (stat.size <= 2 * 1024 * 1024) {
      const buffer = fs.readFileSync(filePath);
      if (!buffer.includes(0)) {
        const text = buffer.toString("utf8");
        for (const secret of SECRET_PATTERNS) {
          if (secret.pattern.test(text)) errors.push(`${secret.name} pattern in ${relative}`);
        }
      }
    }
  }

  const unresolvedRights = images.filter((image) =>
    ["needs_review", "restricted", "", null, undefined].includes(image.rights_status),
  );
  if (unresolvedRights.length > 0) {
    warnings.push(`${unresolvedRights.length} image records require rights review`);
  }
  if (project.targets?.github_visibility === "public" && unresolvedRights.length > 0) {
    errors.push("Public GitHub target conflicts with unresolved image-rights records");
  }
  if (state.stages?.prototype?.status !== "complete") {
    warnings.push("Prototype stage is not marked complete");
  }
  if (!fs.existsSync(path.join(root, ".git"))) {
    warnings.push("Project is not a local Git repository");
  }

  const report = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    target: project.targets || {},
    counts: {
      files_scanned: files.length,
      images: images.length,
      unresolved_image_rights: unresolvedRights.length,
    },
    errors: [...new Set(errors)],
    warnings: [...new Set(warnings)],
  };
  if (!args["dry-run"]) {
    writeJsonAtomic(path.join(root, "generated/publish-preflight.json"), report);
  }
  console.log(JSON.stringify({ok: report.errors.length === 0, ...report}, null, 2));
  if (report.errors.length > 0 || (args.strict && report.warnings.length > 0)) {
    process.exitCode = 1;
  }
} catch (error) {
  fail(error);
}
