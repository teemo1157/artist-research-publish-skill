# Artist Research & Publish Skill

A reusable Codex Skill for researching artists and publicly documented works, archiving images with provenance, selecting visual references, producing bilingual research prototypes, handing editable layouts to Figma, and optionally publishing through GitHub and Vercel.

The Skill is data-first and resumable:

- canonical JSONL records generate human-readable tables and frontend data;
- every stage is tracked in `state.json`;
- visual-reference selection happens before visual-direction generation;
- Figma writes and public production releases require explicit confirmation;
- artist data, copyrighted images, credentials, and private project artifacts are not bundled.

## Skill path

```text
skills/artist-research-publish/
```

## Install

Use Codex’s Skill installer with this repository and the path above, or copy the Skill directory into:

```text
~/.codex/skills/artist-research-publish/
```

## Invoke

```text
Use $artist-research-publish to research [artist], archive public works and images,
offer visual references for selection, build a bilingual research website,
and pause before Figma or public production writes.
```

## Included automation

- safe project initialization and adoption;
- JSON/JSONL structure validation;
- generated TSV, Markdown, coverage, and frontend data;
- image existence, MIME, SHA-256, and duplicate auditing;
- atomic stage updates;
- secret, large-file, and image-rights publishing preflight;
- a synthetic self-test that contains no artist media.

The repository does not grant rights to third-party artwork or documentation collected by projects that use the Skill.

## License

The original Skill instructions, scripts, templates, and repository documentation are available under the [MIT License](LICENSE).

The MIT License does not grant rights to third-party artworks, images, publications, or other materials collected by projects that use the Skill.
