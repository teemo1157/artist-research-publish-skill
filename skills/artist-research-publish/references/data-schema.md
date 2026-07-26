# Canonical data schema

## Contents

1. [Project configuration](#project-configuration)
2. [Run state](#run-state)
3. [Decisions](#decisions)
4. [Artwork records](#artwork-records)
5. [Source records](#source-records)
6. [Image records](#image-records)
7. [Overrides](#overrides)
8. [Stable IDs and provenance](#stable-ids-and-provenance)
9. [Generated outputs](#generated-outputs)

Use UTF-8 JSON for configuration and JSON Lines for growing record sets. Keep `schema_version` explicit. Treat `data/` as canonical and `generated/` as replaceable.

## Project configuration

`project.json`:

```json
{
  "schema_version": 1,
  "project_slug": "example-artist",
  "artist": {
    "native_name": "示例艺术家",
    "international_name": "Example Artist",
    "official_website": "https://example.com"
  },
  "output_language": "zh-en",
  "research_boundary": {
    "statement": "Official public Works records accessed on 2026-07-26 plus institutional supplements",
    "accessed_at": "2026-07-26",
    "primary_domains": ["example.com"]
  },
  "targets": {
    "figma_url": null,
    "github_visibility": null,
    "vercel_project": null
  }
}
```

Allowed `output_language` values: `zh`, `en`, `zh-en`.

## Run state

`state.json`:

```json
{
  "schema_version": 1,
  "updated_at": "2026-07-26T00:00:00.000Z",
  "stages": {
    "preflight": {"status": "complete", "artifacts": [], "notes": []},
    "research": {"status": "in_progress", "artifacts": [], "notes": []},
    "images": {"status": "pending", "artifacts": [], "notes": []},
    "outputs": {"status": "pending", "artifacts": [], "notes": []},
    "references": {"status": "pending", "artifacts": [], "notes": []},
    "directions": {"status": "pending", "artifacts": [], "notes": []},
    "prototype": {"status": "pending", "artifacts": [], "notes": []},
    "figma": {"status": "not_requested", "artifacts": [], "notes": []},
    "publish": {"status": "not_requested", "artifacts": [], "notes": []}
  }
}
```

Allowed stage statuses: `pending`, `in_progress`, `awaiting_user`, `complete`, `blocked`, `not_requested`.

## Decisions

`decisions.json`:

```json
{
  "schema_version": 1,
  "visual_references": {
    "status": "pending",
    "primary": null,
    "supporting": [],
    "approved_at": null
  },
  "visual_direction": {
    "status": "pending",
    "selection": null,
    "rules": {},
    "approved_at": null
  },
  "figma_write": {
    "status": "not_requested",
    "target_url": null,
    "approved_at": null
  },
  "publishing": {
    "status": "not_requested",
    "github_visibility": null,
    "production_overwrite": false,
    "approved_at": null
  }
}
```

## Artwork records

Store one object per line in `data/artworks.jsonl`:

```json
{
  "schema_version": 1,
  "id": "example-artist--signal-garden--2026",
  "title_original": "Signal Garden",
  "title_translation": {
    "value": "信号花园",
    "method": "research_translation",
    "status": "needs_review"
  },
  "dates": {
    "work_year": "2026",
    "published_at": "2026-01-01",
    "version_year": null
  },
  "record_type": "work",
  "medium": ["Animation", "Audiovisual", "Generative"],
  "materials_technology": ["Processing", "Java"],
  "dimensions": null,
  "venues": [],
  "description": null,
  "mechanism": null,
  "themes": [],
  "official_url": "https://example.com/work",
  "source_ids": ["src-artist-work-signal-garden"],
  "field_provenance": {
    "dates.work_year": {
      "source_id": "src-artist-work-signal-garden",
      "method": "stated",
      "confidence": "high",
      "status": "reviewed"
    }
  },
  "completeness": "partial",
  "review_status": "needs_review"
}
```

Allowed `record_type` values should be project-specific but must distinguish at least `work`, `version`, `exhibition`, `commission`, and `documentation` when those records coexist.

## Source records

Store one object per line in `data/sources.jsonl`:

```json
{
  "schema_version": 1,
  "id": "src-artist-work-signal-garden",
  "title": "Signal Garden",
  "url": "https://example.com/work",
  "source_type": "artist_official",
  "publisher": "Artist studio",
  "accessed_at": "2026-07-26",
  "language": "en",
  "authority": "primary",
  "snapshot_path": "03_sources/snapshots/2026-07-26_signal-garden.html",
  "notes": null
}
```

Suggested `source_type` values: `artist_official`, `museum`, `gallery`, `biennial`, `university`, `publisher`, `formal_interview`, `paper`, `reputable_media`.

## Image records

Store one object per line in `data/images.jsonl`:

```json
{
  "schema_version": 1,
  "id": "img-example-artist--signal-garden--2026--001",
  "work_id": "example-artist--signal-garden--2026",
  "kind": "installation_view",
  "source_page_url": "https://example.com/work",
  "source_media_url": "https://example.com/image.jpg",
  "local_path": "02_images/originals/example-artist--signal-garden--2026/001.jpg",
  "derivative_path": "02_images/derivatives/example-artist--signal-garden--2026/001.webp",
  "width": 2400,
  "height": 1600,
  "mime_type": "image/jpeg",
  "bytes": 1024000,
  "sha256": null,
  "credit": "Artist website; photographer not stated",
  "rights_status": "needs_review",
  "archive_status": "downloaded",
  "failure_reason": null
}
```

Suggested image kinds: `overall`, `installation_view`, `detail`, `material_structure`, `operating`, `audience_interaction`, `diagram`, `video_cover`.

## Overrides

Keep reviewed artist-specific corrections in `overrides.json`:

```json
{
  "schema_version": 1,
  "artworks": {
    "example-artist--signal-garden--2026": {
      "title_translation": {
        "value": "信号花园",
        "method": "approved_research_translation",
        "status": "reviewed"
      }
    }
  }
}
```

Apply overrides during output generation without changing raw source snapshots.

## Stable IDs and provenance

- Build IDs from normalized artist, title, and first known work year.
- Do not use row numbers; inserting a new work must not change existing IDs.
- Preserve separate IDs for venue versions when their documentation or configuration differs materially.
- Point provenance to source IDs rather than repeating URLs everywhere.
- Use `stated`, `paraphrased`, `normalized`, `translated`, or `inferred` as field methods.
- Use `high`, `medium`, or `low` confidence.
- Use `reviewed`, `needs_review`, or `conflicting` review status.

## Generated outputs

Generate, rather than hand-maintain:

- `generated/works.tsv`;
- `generated/sources.tsv`;
- `generated/images.tsv`;
- `generated/works-by-year.md`;
- `generated/missing-data.md`;
- `generated/coverage.json`;
- a frontend-ready JSON bundle when a website is in scope.

Regenerate all derived outputs after canonical data or overrides change.
