# Prototype and QA

## Data architecture

Read canonical JSONL at build time or generate a frontend JSON bundle. Do not duplicate artwork facts in React components. Display source, rights, completeness, and uncertainty as first-class fields.

## Interaction requirements

When requested, support:

- work search;
- filters for time, medium, mechanism, input, and version;
- grid and list views;
- work detail panels;
- source links opening in a new tab;
- Chinese and English switching without page reload;
- preservation of filters, active work, detail state, and view mode during language changes;
- persistence of the last language preference.

Keep original titles, institutions, people, and technical proper nouns visible.

## Layout requirements

- Start with a 1440 px desktop reference and test at 390 px mobile width.
- Keep body reading width near 720–820 px unless the selected direction requires otherwise.
- Align card titles, metadata, and action rows to a consistent grid.
- Use stable image ratios and explicit object-fit behavior.
- Prevent variable text length from breaking card rhythm.
- Place sources and credits near the related work, not only in a global footer.

## Required checks

Run the available equivalents of:

1. production build;
2. unit or schema tests;
3. desktop and mobile browser checks;
4. image load and failed-request checks;
5. internal and external link checks;
6. language-state checks;
7. filter and detail-panel checks;
8. overflow and clipping checks;
9. console error and warning checks;
10. basic keyboard and accessible-name checks.

Record the command, date, result, and relevant evidence. Do not mark the prototype complete while build errors, failed primary images, broken source links, or blocking console errors remain.

## Deployment parity

Repeat a compact smoke test on the public production URL. Local success does not prove production routing, assets, cache headers, or environment configuration.
