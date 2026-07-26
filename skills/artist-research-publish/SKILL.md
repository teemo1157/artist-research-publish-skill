---
name: artist-research-publish
description: Run an end-to-end, resumable workflow for researching an artist and their publicly documented works, archiving images with provenance, generating research tables, presenting visual references for user selection, producing reviewed visual directions and a bilingual research website, optionally syncing editable layouts to Figma and publishing to GitHub or Vercel. Use when the user asks to collect artist references, build or continue an artist case-study archive, organize artwork images and sources, create a research website, sync an artist archive to Figma, or deploy the resulting site.
---

# Artist Research & Publish

Build a traceable artist-research archive from public sources, turn it into a reviewed visual prototype, and optionally hand it off to Figma and production hosting. Keep source data separate from generated outputs so the project can resume safely and update without manual drift.

## Start every run

1. Announce that this skill is active and state which stages are in scope.
2. Inspect the requested project root before creating files.
3. Read existing `project.json`, `state.json`, and `decisions.json` when present.
4. Preserve user files and unknown content. Never replace an existing project unless the user explicitly requests replacement.
5. Create or update a working plan. Mark a stage complete only after its required validation succeeds.
6. Use `scripts/init-project.mjs` only for a new archive. Use `--adopt` after inspecting a non-empty legacy archive, or `--resume` for an initialized archive.

Example:

```bash
node scripts/init-project.mjs \
  --root "/absolute/path/to/archive" \
  --artist-native "示例艺术家" \
  --artist-international "Example Artist" \
  --website "https://example.com" \
  --language "zh-en"
```

## Load only the references needed

- Read [research-policy.md](references/research-policy.md) before source research, factual writing, or image collection.
- Read [data-schema.md](references/data-schema.md) before creating or changing JSONL records.
- Read [visual-selection.md](references/visual-selection.md) before collecting visual references or generating directions.
- Read [prototype-qa.md](references/prototype-qa.md) before building or verifying a website.
- Read [figma-sync.md](references/figma-sync.md) only when Figma or FigJam is in scope.
- Read [publishing.md](references/publishing.md) only when GitHub, Vercel, Sites, or another public host is in scope.

## Apply core guardrails

- Define “complete” as a dated public-source boundary, never as an unverifiable catalogue raisonné.
- Prefer artist, museum, gallery, biennial, university, publisher, and formal interview sources.
- Preserve titles, institution names, credits, uncertainty, and access dates.
- Attach provenance to every material factual field. Label inference and translation explicitly.
- Treat source records as canonical. Generate Markdown, TSV, indexes, and website data from them.
- Keep originals and web derivatives separate. Do not crop watermarks or erase credits.
- Keep artist media and research data out of this Skill’s own repository.
- Do not publish copyrighted media, make a repository public, overwrite production, or write to Figma without explicit authorization.
- Do not store credentials, tokens, `.env` files, private keys, or authenticated page snapshots.

## Run the staged workflow

### Stage 0 — Preflight and scope

Inspect existing files and determine whether to start, resume, or repair. Record:

- native and international artist names;
- official website or `needs_research`;
- project root and output language;
- public-source boundary;
- Figma and publishing targets;
- whether existing research must be preserved.

Initialize the archive when needed, then run:

```bash
node scripts/validate-project.mjs --project "/absolute/path/to/archive"
```

### Stage 1 — Research boundary and source ledger

Define the statistical boundary before collecting works. Save each source to `data/sources.jsonl`, including source type, access date, authority level, and snapshot path when allowed.

Separate:

- official publication date;
- first known work year;
- version or venue year;
- project, edition, exhibition, and documentation records.

Never silently merge versions.

### Stage 2 — Artist and work records

Create `data/artworks.jsonl` as the single source of truth. Give every record a stable ID that does not depend on row order. Record per-field provenance, confidence, and review status.

Use `overrides.json` for reviewed translations, corrections, and artist-specific classifications. Do not hard-code artist data into reusable scripts.

### Stage 3 — Image archive

Create one work folder per stable work ID. Save public originals under `02_images/originals/` and optimized website variants under `02_images/derivatives/`.

Record each file in `data/images.jsonl`. Then run:

```bash
node scripts/audit-images.mjs --project "/absolute/path/to/archive"
```

Use hashes to detect exact duplicates. Preserve different angles and states even when visually similar. Keep failed or restricted downloads in the ledger with a status; do not fabricate local files.

### Stage 4 — Generate research outputs

Validate the canonical records, then generate human-readable deliverables:

```bash
node scripts/validate-project.mjs --project "/absolute/path/to/archive"
node scripts/build-outputs.mjs --project "/absolute/path/to/archive"
```

Review `generated/coverage.json` and `generated/missing-data.md`. Report gaps instead of filling them speculatively.

### Stage 5 — Visual-reference selection checkpoint

Collect 8–12 current, accessible reference cases. For each case, show a direct link, a preview when permitted, the useful pattern, reading suitability, and a caution about what not to copy.

Ask the user to select:

- one primary reference for the overall system;
- two or three supporting references for typography, navigation, filtering, image ratios, or diagrams.

Pause here. Save the approved choices in `decisions.json`. Do not generate final directions before selection.

### Stage 6 — Visual-direction checkpoint

Generate two or three materially different directions using approved references and real project content. Include artist names, work cards, chronology, material notes, sources, and image credits rather than placeholder UI.

Present the directions together with tradeoffs and ask the user to choose one. Pause here. Save the selected direction and durable design rules in `decisions.json`.

### Stage 7 — Prototype and QA

Build a runnable, responsive prototype from canonical data and the selected direction. Keep original work titles and proper nouns visible in every language.

Run build, tests, browser interaction checks, image checks, link checks, and console checks. Verify language switching does not reset filters, active work, view mode, or details. Record evidence in `state.json` and the project’s QA output.

### Stage 8 — Figma write checkpoint

Confirm the target is Figma Design rather than FigJam. Perform a read-only target inspection and describe the exact pages or frames to be written. Ask for final write confirmation.

After confirmation, sync editable structure where possible, preserve existing unrelated content, record node or page identifiers, and compare the result with the prototype. Use screenshots only as a documented fallback, not as the sole high-fidelity deliverable.

### Stage 9 — Public publishing checkpoint

Run:

```bash
node scripts/preflight-publish.mjs --project "/absolute/path/to/archive"
```

Show repository visibility, copyright risks, large files, build command, output directory, target project, and domain. Ask separately for permission to:

- create or make a GitHub repository public;
- grant provider access to the repository;
- create or overwrite a production deployment.

Connect GitHub to the host before the first production release. Prefer one Git-sourced production deployment over an initial CLI deployment followed by a second connection-test deployment.

### Stage 10 — Delivery and resume state

Verify the public URL without authenticated cookies, inspect the final deployment, and check runtime or console errors. Deliver:

- artist research document;
- canonical records and generated tables;
- image directory, manifest, and missing-data report;
- visual references and recorded decisions;
- runnable prototype and QA result;
- Figma link when applicable;
- repository and production links when applicable;
- completed stages and remaining manual checks.

Update `state.json` atomically:

```bash
node scripts/update-stage.mjs \
  --project "/absolute/path/to/archive" \
  --stage "publish" \
  --status "complete" \
  --artifact "https://example.vercel.app"
```

## Resume safely

- Revalidate artifacts before trusting a `complete` state.
- Reset only the affected stage and its downstream derived outputs when canonical data changes.
- Never delete source records merely because a remote page disappeared.
- Write new source snapshots with dates instead of overwriting earlier evidence.
- Use `--dry-run` where supported before a wide or externally visible mutation.
