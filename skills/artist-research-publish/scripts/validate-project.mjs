import fs from "node:fs";
import path from "node:path";
import {
  fail,
  parseArgs,
  readJson,
  readJsonl,
  requireArg,
  resolveProjectRoot,
  STAGES,
  STAGE_STATUSES,
} from "./lib.mjs";

try {
  const args = parseArgs(process.argv.slice(2));
  const root = resolveProjectRoot(requireArg(args, "project"));
  const errors = [];
  const warnings = [];

  for (const required of [
    "project.json",
    "state.json",
    "decisions.json",
    "overrides.json",
    "data/artworks.jsonl",
    "data/sources.jsonl",
    "data/images.jsonl",
  ]) {
    if (!fs.existsSync(path.join(root, required))) {
      errors.push(`Missing ${required}`);
    }
  }
  if (errors.length > 0) {
    console.log(JSON.stringify({ok: false, errors, warnings}, null, 2));
    process.exitCode = 1;
  } else {
    const project = readJson(path.join(root, "project.json"));
    const state = readJson(path.join(root, "state.json"));
    const decisions = readJson(path.join(root, "decisions.json"));
    const artworks = readJsonl(path.join(root, "data/artworks.jsonl"));
    const sources = readJsonl(path.join(root, "data/sources.jsonl"));
    const images = readJsonl(path.join(root, "data/images.jsonl"));

    if (project.schema_version !== 1) errors.push("project.json schema_version must be 1");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.project_slug || "")) {
      errors.push("project_slug must use lowercase letters, digits, and single hyphens");
    }
    if (!project.artist?.native_name || !project.artist?.international_name) {
      errors.push("artist native_name and international_name are required");
    }
    if (!["zh", "en", "zh-en"].includes(project.output_language)) {
      errors.push("output_language must be zh, en, or zh-en");
    }

    for (const stage of STAGES) {
      const status = state.stages?.[stage]?.status;
      if (!STAGE_STATUSES.includes(status)) {
        errors.push(`state.json stage ${stage} has invalid status ${status}`);
      }
    }
    if (decisions.schema_version !== 1) {
      errors.push("decisions.json schema_version must be 1");
    }

    const sourceIds = new Set();
    for (const [index, source] of sources.entries()) {
      const prefix = `data/sources.jsonl:${index + 1}`;
      if (!source.id) errors.push(`${prefix} missing id`);
      if (sourceIds.has(source.id)) errors.push(`${prefix} duplicate id ${source.id}`);
      sourceIds.add(source.id);
      if (!/^https?:\/\//.test(source.url || "")) errors.push(`${prefix} invalid url`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(source.accessed_at || "")) {
        errors.push(`${prefix} accessed_at must use YYYY-MM-DD`);
      }
      if (!source.source_type || !source.authority) {
        errors.push(`${prefix} source_type and authority are required`);
      }
    }

    const artworkIds = new Set();
    for (const [index, artwork] of artworks.entries()) {
      const prefix = `data/artworks.jsonl:${index + 1}`;
      if (!artwork.id) errors.push(`${prefix} missing id`);
      if (artworkIds.has(artwork.id)) errors.push(`${prefix} duplicate id ${artwork.id}`);
      artworkIds.add(artwork.id);
      if (!artwork.title_original) errors.push(`${prefix} missing title_original`);
      if (!artwork.dates?.work_year) warnings.push(`${prefix} missing dates.work_year`);
      if (!Array.isArray(artwork.source_ids) || artwork.source_ids.length === 0) {
        errors.push(`${prefix} requires at least one source_id`);
      } else {
        for (const sourceId of artwork.source_ids) {
          if (!sourceIds.has(sourceId)) errors.push(`${prefix} unknown source_id ${sourceId}`);
        }
      }
      if (!artwork.field_provenance || typeof artwork.field_provenance !== "object") {
        errors.push(`${prefix} missing field_provenance`);
      }
    }

    const imageIds = new Set();
    for (const [index, image] of images.entries()) {
      const prefix = `data/images.jsonl:${index + 1}`;
      if (!image.id) errors.push(`${prefix} missing id`);
      if (imageIds.has(image.id)) errors.push(`${prefix} duplicate id ${image.id}`);
      imageIds.add(image.id);
      if (!artworkIds.has(image.work_id)) errors.push(`${prefix} unknown work_id ${image.work_id}`);
      if (!/^https?:\/\//.test(image.source_page_url || "")) {
        errors.push(`${prefix} invalid source_page_url`);
      }
      if (image.archive_status === "downloaded" && !image.local_path) {
        errors.push(`${prefix} downloaded image requires local_path`);
      }
      if (!image.rights_status) warnings.push(`${prefix} missing rights_status`);
    }

    if (artworks.length === 0) warnings.push("No artwork records yet");
    if (sources.length === 0) warnings.push("No source records yet");
    if (images.length === 0) warnings.push("No image records yet");

    const ok = errors.length === 0 && (!args.strict || warnings.length === 0);
    console.log(
      JSON.stringify(
        {
          ok,
          counts: {artworks: artworks.length, sources: sources.length, images: images.length},
          errors,
          warnings,
        },
        null,
        2,
      ),
    );
    if (!ok) process.exitCode = 1;
  }
} catch (error) {
  fail(error);
}
