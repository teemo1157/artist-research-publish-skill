import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "artist-research-publish-"));
const project = path.join(sandbox, "fixture");

function run(script, args) {
  const result = spawnSync(process.execPath, [path.join(here, script), ...args], {
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(`${script} failed\n${result.stdout}\n${result.stderr}`);
  }
  return result.stdout;
}

try {
  run("init-project.mjs", [
    "--root",
    project,
    "--artist-native",
    "测试艺术家",
    "--artist-international",
    "Test Artist",
    "--website",
    "https://example.com",
    "--language",
    "zh-en",
  ]);

  const source = {
    schema_version: 1,
    id: "src-test-work",
    title: "Test Work",
    url: "https://example.com/work",
    source_type: "artist_official",
    publisher: "Test Artist",
    accessed_at: "2026-07-26",
    language: "en",
    authority: "primary",
    snapshot_path: null,
    notes: null,
  };
  const artwork = {
    schema_version: 1,
    id: "test-artist--test-work--2026",
    title_original: "Test Work",
    title_translation: {
      value: "测试作品",
      method: "research_translation",
      status: "reviewed",
    },
    dates: {work_year: "2026", published_at: "2026-07-26", version_year: null},
    record_type: "work",
    medium: ["Generative"],
    materials_technology: ["JavaScript"],
    dimensions: "Variable",
    venues: ["Test Venue"],
    description: "Synthetic fixture",
    mechanism: "Rule-based generation",
    themes: ["systems"],
    official_url: "https://example.com/work",
    source_ids: ["src-test-work"],
    field_provenance: {
      "dates.work_year": {
        source_id: "src-test-work",
        method: "stated",
        confidence: "high",
        status: "reviewed",
      },
    },
    completeness: "complete",
    review_status: "reviewed",
  };
  const imageDir = path.join(
    project,
    "02_images",
    "originals",
    "test-artist--test-work--2026",
  );
  fs.mkdirSync(imageDir, {recursive: true});
  const imagePath = path.join(imageDir, "001.png");
  fs.writeFileSync(
    imagePath,
    Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    ),
  );
  const image = {
    schema_version: 1,
    id: "img-test-work-001",
    work_id: artwork.id,
    kind: "overall",
    source_page_url: "https://example.com/work",
    source_media_url: "https://example.com/work.png",
    local_path: path.relative(project, imagePath),
    derivative_path: null,
    width: 1,
    height: 1,
    mime_type: "image/png",
    bytes: fs.statSync(imagePath).size,
    sha256: null,
    credit: "Synthetic test fixture",
    rights_status: "cleared_for_public",
    archive_status: "downloaded",
    failure_reason: null,
  };

  fs.writeFileSync(path.join(project, "data/sources.jsonl"), `${JSON.stringify(source)}\n`);
  fs.writeFileSync(path.join(project, "data/artworks.jsonl"), `${JSON.stringify(artwork)}\n`);
  fs.writeFileSync(path.join(project, "data/images.jsonl"), `${JSON.stringify(image)}\n`);

  run("validate-project.mjs", ["--project", project]);
  run("build-outputs.mjs", ["--project", project]);
  run("audit-images.mjs", ["--project", project]);
  run("update-stage.mjs", [
    "--project",
    project,
    "--stage",
    "outputs",
    "--status",
    "complete",
    "--artifact",
    "generated/coverage.json",
  ]);
  run("preflight-publish.mjs", ["--project", project]);

  for (const required of [
    "generated/works.tsv",
    "generated/coverage.json",
    "generated/frontend.json",
    "generated/image-audit.json",
    "generated/publish-preflight.json",
  ]) {
    if (!fs.existsSync(path.join(project, required))) {
      throw new Error(`Missing self-test artifact: ${required}`);
    }
  }
  console.log(JSON.stringify({ok: true, tests: 5}, null, 2));
} finally {
  fs.rmSync(sandbox, {recursive: true, force: true});
}
