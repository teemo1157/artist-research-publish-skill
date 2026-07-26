import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {
  fail,
  parseArgs,
  readJson,
  requireArg,
  resolveProjectRoot,
  slugify,
  writeJsonAtomic,
  writeTextAtomic,
} from "./lib.mjs";

const DIRECTORY_LAYOUT = [
  "00_artist",
  "01_works",
  "02_images/originals",
  "02_images/derivatives",
  "03_sources/snapshots",
  "04_visual-references",
  "05_prototype",
  "06_figma",
  "07_publish",
  "data",
  "generated",
  "run",
];

try {
  const args = parseArgs(process.argv.slice(2));
  const root = resolveProjectRoot(requireArg(args, "root"));
  const projectPath = path.join(root, "project.json");
  const exists = fs.existsSync(root);
  const initialized = fs.existsSync(projectPath);

  if (args.resume) {
    if (!initialized) {
      throw new Error("--resume requires an existing project.json");
    }
    console.log(JSON.stringify({ok: true, mode: "resume", root}, null, 2));
    process.exit(0);
  }

  if (initialized) {
    throw new Error("Project is already initialized; use --resume");
  }

  if (exists && fs.readdirSync(root).length > 0 && !args.adopt) {
    throw new Error(
      "Target directory is not empty. Inspect it first, then use --adopt to preserve and initialize existing content.",
    );
  }

  const nativeName = requireArg(args, "artist-native");
  const internationalName = requireArg(args, "artist-international");
  const language = String(args.language || "zh-en");
  if (!["zh", "en", "zh-en"].includes(language)) {
    throw new Error("--language must be zh, en, or zh-en");
  }

  const here = path.dirname(fileURLToPath(import.meta.url));
  const templates = path.resolve(here, "..", "assets", "project-templates");
  const project = readJson(path.join(templates, "project.json"));
  const state = readJson(path.join(templates, "state.json"));
  const decisions = readJson(path.join(templates, "decisions.json"));
  const overrides = readJson(path.join(templates, "overrides.json"));
  const slug = String(args.slug || slugify(internationalName));
  if (!slug) throw new Error("Could not derive a project slug; pass --slug");

  project.project_slug = slug;
  project.artist.native_name = nativeName;
  project.artist.international_name = internationalName;
  project.artist.official_website = String(args.website || "needs_research");
  project.output_language = language;

  const now = new Date().toISOString();
  state.updated_at = now;
  state.stages.preflight = {
    status: "complete",
    artifacts: ["project.json", "state.json", "decisions.json"],
    notes: ["Archive initialized without replacing existing files."],
    completed_at: now,
  };

  fs.mkdirSync(root, {recursive: true});
  for (const directory of DIRECTORY_LAYOUT) {
    fs.mkdirSync(path.join(root, directory), {recursive: true});
  }

  const initialFiles = new Map([
    ["project.json", `${JSON.stringify(project, null, 2)}\n`],
    ["state.json", `${JSON.stringify(state, null, 2)}\n`],
    ["decisions.json", `${JSON.stringify(decisions, null, 2)}\n`],
    ["overrides.json", `${JSON.stringify(overrides, null, 2)}\n`],
    ["data/artworks.jsonl", ""],
    ["data/sources.jsonl", ""],
    ["data/images.jsonl", ""],
    [".gitignore", fs.readFileSync(path.join(templates, "gitignore.txt"), "utf8")],
  ]);

  const created = [];
  const preserved = [];
  for (const [relativePath, content] of initialFiles) {
    const target = path.join(root, relativePath);
    if (fs.existsSync(target)) {
      preserved.push(relativePath);
      continue;
    }
    writeTextAtomic(target, content);
    created.push(relativePath);
  }

  writeJsonAtomic(projectPath, project);
  writeJsonAtomic(path.join(root, "state.json"), state);

  console.log(
    JSON.stringify(
      {ok: true, mode: args.adopt ? "adopt" : "create", root, created, preserved},
      null,
      2,
    ),
  );
} catch (error) {
  fail(error);
}
