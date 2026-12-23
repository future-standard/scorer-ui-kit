# Code Connect Guide

How this repository maps the Figma UI Kit to the code in `packages/ui-lib`, and how to keep the two in step. It is written for developers and AI agents. To run the whole process with an agent, use the `/code-connect-sync` skill.

With Code Connect, selecting a component in Figma Dev Mode, or reading it through the Figma MCP server, shows the real `scorer-ui-kit` snippet instead of generated CSS.

## Sources

| Figma file | Key | What it maps to |
| --- | --- | --- |
| [SCORER - UI Kit Library](https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library) | `5pU39qhggEXCHM5uVl7Sr5` | Components in `packages/ui-lib/src` |
| [SCORER Icons](https://www.figma.com/design/KYA4GLKC3BHt5cOAPK2azD/SCORER-Icons) | `KYA4GLKC3BHt5cOAPK2azD` | Icon names for `<Icon icon='…' />` |

## Files

| Path | Purpose |
| --- | --- |
| `packages/ui-lib/src/**/X.figma.ts` | Template for one Figma component, next to the code component `X.tsx` |
| `packages/ui-lib/src/Icons/Icons.figma.batch.json` | One entry per icon, rendered by `Icons.figma.batch.ts` |
| `packages/ui-lib/code-connect/helpers.ts` | Shared template helpers (attributes, lists, icons, hidden layers) |
| `packages/ui-lib/code-connect/ui-kit.snapshot.json` | Properties, variants and layers of the mapped components, as Figma had them |
| `packages/ui-lib/code-connect/icons.snapshot.json` | Id, name and key of every icon in the icons file |
| `packages/ui-lib/code-connect/unmapped.json` | Exports and icons left unmapped on purpose, each with a reason |
| `packages/ui-lib/code-connect/*.plugin.js` | Read-only scripts that produce the snapshots inside Figma |
| `figma.config.json`, `tsconfig.figma.json` | Code Connect and type-check configuration |

When two Figma components map to one code component, add a suffix: `Label.Checkbox.figma.ts`, `SplitLayout.Vertical.figma.ts`.

## Commands

```bash
npm run figma:check                      # offline check, also run in CI
npm run figma:check:print -- PageHeader  # print the snippets a template renders
npm run figma:snapshot -- result.json    # merge a snapshot exported from Figma

# These need FIGMA_ACCESS_TOKEN (scopes: Code Connect write, File content read)
npm run figma:preview -- packages/ui-lib/src/Form/atoms/Button.figma.ts --unique
npm run figma:publish:dry
npm run figma:publish
```

`figma:check` runs every template for every recorded variant, with each boolean on and off, with awkward text, and with other components in the swap slots. It fails when:

- a template reads a property, option or layer the snapshot does not have
- an option in the snapshot is missing from a `getEnum` mapping
- a snippet does not type-check against the library's real props
- an exported component or a code icon is neither mapped nor listed in `unmapped.json`

It compares against the snapshot, not against live Figma. A change made in Figma is only noticed after the snapshot is refreshed.

`figma:preview` renders on Figma's side without publishing. Until a nested component is published, its parent shows `no Code Connect template found`, `NoIcon` or an empty value in its place, even when both templates are previewed together. `figma:check` covers nesting offline.

## When something changes

### A component's props change in code

1. Run `npm run figma:check`. A renamed or removed prop fails with the snippet that used it.
2. Update the template. If a new prop has a matching Figma property, map it.

### A component is added to the library

1. Look for it in the Figma file.
2. If it exists, add a template (below). If not, add it to `unmapped.json` with the reason.

### A component changes in Figma

1. Refresh the snapshot (below) and read its diff: it shows exactly what the designers changed.
2. Run `npm run figma:check` and fix what it reports.
3. New properties do not fail the check unless they are new options of a mapped variant. Look for them in the diff.

### An icon is added

1. Refresh `icons.snapshot.json`.
2. When `@future-standard/icons` has the icon, add an entry to `Icons.figma.batch.json`. Compare the drawings, not only the names: `Devices/Edge` draws a folder and maps to `DevicesFolder`.

## Adding a template

1. Get the node id of the component set (not of a variant, not of an instance) and make sure the component is published.
2. Add the id to `NODE_IDS` in `snapshot.plugin.js`, together with any nested component the template reads, and refresh the snapshot.
3. Create `X.figma.ts` next to `X.tsx`:

```ts
// url=https://www.figma.com/design/5pU39qhggEXCHM5uVl7Sr5/SCORER---UI-Kit-Library?node-id=92-4083
// source=packages/ui-lib/src/Indicators/Spinner.tsx
// component=Spinner
import figma from 'figma';
import { element } from '../../code-connect/helpers';

const instance = figma.selectedInstance;

const size = instance.getEnum('Size', { Small: 'small', Medium: 'medium', Large: 'large', XLarge: 'xlarge' });

export default {
  example: figma.code`${element('Spinner', `size='${size}'`, `styling='primary'`)}`,
  imports: [`import { Spinner } from 'scorer-ui-kit'`],
  id: 'spinner',
  metadata: { nestable: true },
};
```

4. Run `npm run figma:check:print -- X` and read the output as a developer would paste it.

### Rules

- Write `.figma.ts` templates only. Do not use `.figma.tsx` or `figma.connect()`, which are the older parser format.
- The three header comments are read by the CLI and must stay at the top.
- Never emit a prop the component does not have. If a Figma property has no code equivalent, leave it out and add it to the list below.
- List every option in `getEnum`, including the ones that change nothing.
- Never join or concatenate the `example` of another template: it is an object. Interpolate it in `figma.code`, or use `lines()`.
- Pass plain values between templates with `metadata.props` and read them with `published()`.
- Read icons with `iconAttr()` or `iconEntry()`. When the design uses an icon the code lacks, they print `NoIcon` and name the Figma icon in a comment.
- Read repeated layers behind "Show X" booleans with `shownInstances()`.
- Lower-case names such as `handleClick` or `options` stand for whatever the app supplies. The check ignores unknown lower-case names, so check their spelling yourself.

## Refreshing the snapshot

The scripts only read. They run through the Figma MCP server's `use_figma` tool (load the `figma-use` skill first).

1. Run `snapshot.plugin.js` on the UI Kit file once per batch, changing `BATCH` (0, 1, 2 …) until every id is covered. Lower `BATCH_SIZE` if Figma reports that the result is over 64 KB.
2. Run `icons.plugin.js` on the icons file when icons changed.
3. Save each result to a file outside the repository, without retyping it, and import them all:

```bash
npm run figma:snapshot -- batch-0.json batch-1.json batch-2.json icons.json
```

4. Run `npm run check:fix`, then review the diff.

A node that was deleted in Figma is reported and removed from the snapshot. Its template then fails the check until it is deleted or pointed at the replacement.

## Publishing

Publishing is part of the stable release. When `/release` pushes the `vX.Y.Z` tag, `.github/workflows/publish.yml` publishes to npm and then to Figma, so Dev Mode shows the props of the version people can install. Betas do not publish to Figma.

The job needs the `FIGMA_ACCESS_TOKEN` secret, which expires. Setup and renewal are described under [Figma token](packages/ui-lib/README.md#figma-token).

Before a release, run `/code-connect-sync` if the design files changed. The release publishes the templates as they are and does not compare them with Figma.

To publish by hand, for example to fix a wrong snippet between releases, a maintainer does the following from an up-to-date `main`. Everyone in the organisation sees the result immediately.

1. Export `FIGMA_ACCESS_TOKEN` in the shell, or put it in the git-ignored `.env` file at the repository root. Never commit it.
2. `npm run figma:publish:dry`
3. `npm run figma:publish`
4. Select a Button in Dev Mode and check the snippet.

All mappings are published under the label `React`. A second repository that publishes the same nodes under the same label would overwrite them.

This repository owns the mappings for both Figma files, including SCORER Icons. The icons themselves live in their own repository and reach this one as `@future-standard/icons`, but that repository does not publish mappings. The new UI kit (v4) uses these icons only as a legacy set and will get its own icon solution, so it must not publish mappings for the SCORER Icons file either.

The release does not remove mappings. To remove one, unpublish it before deleting its template:

```bash
npx figma connect unpublish --node <figma url> --label React
```

## Known gaps between design and code

| Figma | Code | What the template does |
| --- | --- | --- |
| Theme `Danger` on Button, Multi-Action Button, Spinner, Tooltip | `warning` (`danger` is deprecated) | Maps to `warning` |
| Hover, Focus and Active states | CSS states | Left out |
| Button has only `Size=Default` | `size` has four values | Leaves `size` out |
| Input `Size=Compact`, `Unit` | No compact Input, and `postfix` is not rendered | Left out |
| Input - Password strength indicator | None | Left out |
| Field/Checkbox, Field/Radio, Field/Switch description | None | Left out |
| Input Field with a control other than Input | `TextField` always renders an Input | Wraps the control in `Label` |
| Tabs (Basic) meta label | None | Left out |
| Tag Lists `Fade Edge` | None | Left out |
| Feedback Message counter and text actions | Only the close button | Sets `hideCloseButton` unless the action is Close |
| Filter manual submit button | None | Left out |
| Table locked columns | None | Left out |
| Page Layout `Padding=Legacy` | None | Uses the `default` layout |
| Modal Box checkbox | None on `ConfirmationModal` | Left out |

Filter Dropdown, Sorting Options, Date Picker and Table expose almost no properties in Figma, so their snippets are starting points with placeholder data.

---

**Last Updated:** 2026-12-23
**Maintained By:** Development Team
