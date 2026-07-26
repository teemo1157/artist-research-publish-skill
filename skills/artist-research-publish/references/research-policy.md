# Research and provenance policy

## Source priority

Use sources in this order:

1. Artist website, studio archive, or artist-authored publication.
2. Museum, biennial, gallery, university, residency, or commissioning institution.
3. Formal interviews, catalogues, peer-reviewed papers, and reputable publishers.
4. Reliable secondary reporting for context only.

Do not use search snippets, unattributed reposts, scraped biography aggregators, or social posts as the sole support for a material claim.

## Public boundary

Describe coverage as a dated boundary, for example:

> All work records publicly listed on the artist website as accessed on YYYY-MM-DD, plus institutionally documented projects not present in that list.

Never claim access to private, deleted, undocumented, or unverified works. Preserve the distinction between website publication date, first work year, exhibition year, and later venue version.

## Claim provenance

For every factual field, retain:

- source ID and direct URL;
- access date;
- source type and authority;
- whether the value is quoted, paraphrased, translated, normalized, or inferred;
- confidence and review status.

Use `needs_review` for conflicting dates, dimensions, translations, credits, materials, or venue claims. Do not resolve conflicts by guesswork.

## Translation

Keep official titles unchanged. Add a Chinese or English translation only when:

- the artist or institution supplies one; or
- it is clearly marked as a research translation.

Store reviewed corrections in `overrides.json`, never inside reusable scripts.

## Images and copyright

Prefer direct original files or the highest public resolution. Do not use screenshots when a downloadable original exists. Do not remove watermarks, crop credits, or imply ownership.

Record:

- source page and direct media URL;
- photographer or rights holder when stated;
- allowed use or restriction when stated;
- local filename, hash, byte size, and MIME type;
- archive status and failure reason.

Before public publishing, identify images with missing or restrictive rights information. Default to private research use or linked thumbnails when public reuse is unclear.

## Snapshot policy

Save dated public-page snapshots only when permitted and useful for provenance. Never archive authenticated pages, private dashboards, tokens, personal messages, or restricted downloads.
