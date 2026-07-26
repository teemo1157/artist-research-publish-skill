# Figma synchronization

## Preflight

1. Inspect the target link without writing.
2. Confirm whether it is Figma Design or FigJam.
3. Preserve existing pages, frames, variables, and unrelated research.
4. Check available write capability, plan limits, fonts, and likely capture constraints.
5. Describe the planned pages or frames and request final write confirmation.

Do not force a high-fidelity editable site into FigJam. Keep research boards in FigJam and use or create a Figma Design file for high-fidelity layouts.

## Transfer strategy

Prefer:

1. verified HTML prototype;
2. editable web capture or structured plugin transfer;
3. chapter frames and reusable components;
4. manual repair for known capture limitations;
5. screenshots only as a clearly labeled fallback.

Keep text, images, containers, grids, links, and component structure editable whenever the available integration supports them.

## Idempotency

Record target file key, page names, frame names, and returned node IDs in the project log. On rerun, update the recorded target or add a dated revision; do not create ambiguous duplicates.

## Comparison checklist

Compare prototype and Figma for:

- font substitution;
- size, weight, line height, and wrapping;
- image ratio and crop;
- card width, height, padding, and bottom action baseline;
- Auto Layout fill and hug behavior;
- source links;
- bilingual content;
- light/dark balance and accent colors;
- chapter spacing and long-page continuity.

Diagnose whether each mismatch comes from fonts, Auto Layout, lost margin, unsupported CSS, or capture structure before moving layers manually.

## Failure handling

When API or plugin limits block completion:

- preserve all successfully written content;
- record the exact limitation;
- use safe UI control only when authorized;
- distinguish editable frames from screenshot fallbacks;
- list manual follow-up items precisely.
