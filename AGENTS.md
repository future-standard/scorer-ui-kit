# Agents

This file provides guidance for developers and AI agents to use and extend this UI library correctly and consistently.

## Project Overview

Monorepo UI components library built with React 19, TypeScript, and styled-components.
The library is bundled with **Vite**, linted/formatted with **Biome**, and verified end-to-end with a **Playwright** story sweep (see [Quality checks](#quality-checks)).

Uses npm workspaces to manage three packages:

```bash
packages/
  ui-lib/      # Source of reusable UI components (built & published as `scorer-ui-kit`)
  example/     # Example app that consumes ui-lib (Vite)
  storybook/   # Storybook (v10, react-vite) showcasing ui-lib components
```

## Developing new components for the library

### Prerequisites

- **Node.js 24** — pinned in [`.nvmrc`](.nvmrc) and used by CI (run `nvm use`). The dev toolchain (Vite 8, TypeScript 6, Storybook 10, `concurrently` 10, jsdom 30) requires Node 22.22.2+ on 22.x, 24.15+ on 24.x, or 26+, so Node 18/20 can no longer build the kit.
- npm ≥ 10 (workspaces support)
- Git

> Note: this is the **contributor** toolchain only. Requirements for apps that merely consume the published package are different — see [Using the library on your project](#using-the-library-on-your-project).

### Getting started
1) Install dependencies (root)
```bash
npm install
```

2) Useful scripts (run at repo root)

```bash
# Start ui-lib (watch build) AND the example app together
npm start

# Start everything: ui-lib build, ui-lib types watch, example, and storybook
npm run start:all

# Run an individual workspace
npm run start:ui-lib      # vite build --watch
npm run start:types       # tsc type-declaration watch
npm run start:example     # example app (vite)
npm run start:storybook   # storybook dev on port 9009
```

3) Per-workspace commands (alternative to the root scripts)

```bash
# Build the component library
npm run build -w packages/ui-lib

# Watch & rebuild the library on change
npm start -w packages/ui-lib
```

### Quality checks

```bash
# Lint / format the whole repo with Biome
npm run check          # lint + format check (read-only)
npm run check:fix      # apply safe fixes
npm run lint           # lint only
npm run format         # format only

# Story sweep — the primary runtime check. Drives every Storybook story and
# every example-app route in headless chromium (Playwright), reporting
# console.error / pageerror / load timeouts / render loops per page.
# Requires Storybook + the example app to be running (e.g. `npm run start:all`).
npm run sweep
```

> Vitest also runs as part of `npm test -w packages/ui-lib`, alongside lint and build. `src/index.test.tsx` is a smoke test asserting the package's public exports resolve; a handful of `*.test.tsx` files (`Chips`, `EditableText`, `EditCell`, `TypeTable`) cover the narrow set of defects the sweep **cannot** observe — anything needing a viewport resize, focus order and tab stops, callback timing, or props a component mutates behind its caller's back.
>
> The sweep is the primary runtime check, and **most changes need no test**. If you cannot name what the sweep would miss, write a story instead.

## Code style guidelines for developing new components
- Always check [COMPONENT_INVENTORY.md](COMPONENT_INVENTORY.md) before creating new UI.
- Prefer existing components over custom implementations.
- Formatting and linting are enforced by **Biome** (`biome.json`) — run `npm run check:fix` before committing. Key conventions it enforces:
  - Single quotes for strings (backticks only for template literals); single-quote JSX attributes.
  - Always use semicolons; `es5` trailing commas; 2-space indent; 100-char line width.
  - `import type` for type-only imports; no unused imports/variables.
  - No `console` except `warn`/`error`/`info`/`debug`; hooks must be called at the top level.
  - `any` is discouraged (`noExplicitAny` warns); TypeScript strict mode is enabled — do not use `any`.
- Prefer **arrow-function components** (`const Foo = () => { ... }`) for new and refactored top-level components.
- Prefer explicit interfaces for public component props.
- Comments follow [COMMENT_STYLE_GUIDE.md](COMMENT_STYLE_GUIDE.md). In short: default to none, and write one only when you can name the wrong change it prevents. Design deviations and status notes go in the PR description, not in the code. Keep every comment **out of** `styled` / `css` / `keyframes` template literals — a single backtick inside one ends the literal, and Biome then reformats the result into code that no longer parses.

## Figma Code Connect

Templates named `*.figma.ts` sit next to the components and map the Figma UI Kit to this library. After changing the props of a component, adding a component or adding an icon, run `npm run figma:check` (offline, also run in CI). It fails when a template no longer matches the props, or when a new export is neither mapped nor listed in `packages/ui-lib/code-connect/unmapped.json`. The full process is in [CODE_CONNECT_GUIDE.md](CODE_CONNECT_GUIDE.md), and the `/code-connect-sync` skill runs it. Stable releases publish the templates to Figma. Agents must not publish them by hand unless the user explicitly asks.

## Storybook stories

Stories live in `packages/storybook/src/stories/**/*.stories.tsx` and use CSF 3 with Controls. Knobs are gone (issue #370): `@storybook/addon-knobs` is not installed, so do not import it.

- One file per component, titled `<Group>/<ComponentName>` (for example `Form/Buttons/Button`). The primary, fully controllable story is `Default`; further stories are named by the concept they show (`WithIcon`, `LongValue`).
- Props are `args` on the meta, and every boolean or union prop gets an explicit default there, otherwise its control shows a "Set boolean" button instead of a toggle; callbacks are `fn()` from `storybook/test`; they appear in the docs table and in Controls with no control and log in the Actions panel (never exclude them, the docs table would lose them too). Union props get `control: 'select'`; use `argTypes.<prop>.name` when a prop needs a friendlier label (`children` → `Button text`); icon names use `options: Object.keys(IconSVGs)`.
- Values a story builds itself (drawer content, badge objects, elements) are still args: build the English value once at module scope and let the scene swap in translations, so the object control shows the structure. Use `control: false` with a `table.defaultValue` summary only for props the story deliberately leaves unset.
- A new prop variant is a new arg on the existing story, not a new story. Add a second story only for a distinct use case.
- Stateful demos keep React state in a small wrapper component inside the file and pass it `args`; call `useArgs()` only directly in `render` or a decorator. When a control and the component can both change the same value, keep it in the arg and update it with `updateArgs`, so the panel never shows a stale value.
- Hook demos without a component keep autodocs on and explain the hook in `parameters.docs.description.component`.
- `preview.tsx` wraps every story in the ThemeProvider, a MemoryRouter, NotificationProvider and ModalProvider, the same set an app mounts once at its root. Stories never add their own provider: a nested one would also show up in the docs page's code snippet as if the component needed it.
- Autodocs is on project-wide (`tags: ['autodocs']` in `preview.tsx`), so story files carry no tag; only reference pages (Colors, Fonts, Icons) opt out with `tags: ['!autodocs']`. Docs pages are generated from the component's TypeScript props, so prop descriptions belong in JSDoc on the component interface in `packages/ui-lib/src`, not in the story.

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from 'scorer-ui-kit';
import { fn } from 'storybook/test';

const meta = {
  title: 'Form/Buttons/Button',
  component: Button,
  args: { children: 'Example Title', design: 'primary', size: 'normal', onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
```

## Dependency policy (maintainers)

- Pin every `dependencies`, `devDependencies`, and `overrides` entry to an **exact** version — no `^` or `~`. This is a supply-chain safeguard (e.g. the Shai-Hulud npm worm): exact pins stop `npm install` from silently resolving to a newly published, possibly compromised release within a range.
- **Exception:** ui-lib's `peerDependencies` stay as ranges. They are resolved by the consuming app, not installed here, so pinning them adds no protection and would force an exact version on consumers.
- When bumping a dependency, set the exact version that `package-lock.json` resolves (`npm ls <pkg>`), and always commit the updated `package-lock.json` so installs are reproducible. Run the story sweep (`npm run sweep`) before merging.

## Releasing (maintainers)

Use the `/release` skill for stable versions and `/beta-release` for betas. Both open a release PR and tag `main` after the merge; the tag push publishes to npm through OIDC trusted publishing, with no token. A stable release then publishes Code Connect to Figma, which does need a token that expires. Details, including the npm trusted-publisher setup and how to renew the Figma token, are in [packages/ui-lib/README.md](packages/ui-lib/README.md#release).

## Using the library on your project

### Requirements (consuming the library)

- Node.js **18+** — the published package's support contract (see `engines.node` in `packages/ui-lib/package.json`).
- Peer dependencies your app must provide: `react` ^19, `react-dom` ^19, `react-router` ^7, `react-router-dom` ^7, `styled-components` ^6. `hls.js` ^1.6 is an optional peer (only for the HLS LineUI export).

### Install library

```bash
  npm i scorer-ui-kit
```

### Required Wrappers
- Applications consuming this library MUST include the following providers and styles, best added in `index.tsx`. Missing any of these may result in broken styles, modals, or notifications. Further documentation in [SETTINGS FOR DARK AND LIGHT MODE](packages/ui-lib/theme/dark_light_mode_usage.md)

```tsx
// index.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { defaultTheme, ModalProvider, NotificationProvider, ThemeVariables } from 'scorer-ui-kit';
import { ThemeProvider } from 'styled-components';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App';
// Lato and Monorale fonts must be present either in your public directory or src folder.
import Fonts from './Fonts';
import Style from './style'; // File code below

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider theme={defaultTheme}>
      <ThemeVariables />
      <NotificationProvider>
        <ModalProvider>
          <Router>
            <App />
            <Fonts />
            <Style />
          </Router>
        </ModalProvider>
      </NotificationProvider>
    </ThemeProvider>
  </StrictMode>,
);
```

Call `useThemeToggle()` at the top of `App` — it sets the required light/dark class on `<body>` (in v3 the color variables are scoped to that class).

```ts
// style.ts
import { createGlobalStyle } from 'styled-components';
import { BaseStyles } from 'scorer-ui-kit';

const GlobalStyle = createGlobalStyle`
  ${BaseStyles};
`;

export default GlobalStyle;
```

### Components Available

#### Golden Path for AI Agents
1. Always check [COMPONENT_INVENTORY.md](COMPONENT_INVENTORY.md) before creating new UI.
2. Prefer existing components over custom implementations.
3. Do not assume props, verify against [COMPONENT_INVENTORY.md](COMPONENT_INVENTORY.md)
4. Use provided layout and form components for consistency.
5. If a required component does not exist or is insufficient, state that explicitly.
6. When unsure, ask for clarification rather than guessing.
7. Do not bypass ThemeProvider, ModalProvider, or NotificationProvider to “make things work”.

#### Import syntax

```ts
import { ComponentName } from 'scorer-ui-kit';
```

The exhaustive, source-of-truth export list lives in [`packages/ui-lib/src/index.tsx`](packages/ui-lib/src/index.tsx); the categories below are a summary.

#### Components by Category:

#### Alerts & Notifications (4 components)
- AlertBar
- Notification
- Tooltip
- ConfirmationModal

#### Form Components (29 components)
- Button
- ButtonWithIcon
- ButtonWithLoading
- SplitButton
- IconButton
- ActionButtons
- ButtonsStack
- TextField
- PasswordField
- TextAreaField
- SmallInput
- EditableText
- SelectField
- Checkbox
- RadioButton
- Switch
- SliderInput
- DurationSlider
- PercentageSlider
- InputFileButton
- DropArea
- CropTool
- AvatarUploader
- AreaUploadManager
- Input
- TextArea
- Label
- SelectWrapper
- Form

#### Filter Components (10 components)
- FilterBar
- FilterButton
- FilterDropdown
- FilterInputs
- FilterLayout
- DatePicker
- SortDropdown
- ToggleButton
- FiltersResults
- FilterDropdownContainer

#### Table Components (3 components)
- TypeTable
- TableRowThumbnail
- EditCell

#### Global/Layout Components (11 components)
- GlobalUI
- MainMenu
- TopBar
- ContentLayout
- SplitLayout
- UtilityHeader
- Layout
- Sidebar
- Content
- MainContainer
- Various sidebar atoms

#### Page Components (4 components)
- PageHeader
- PageTitle
- IntroductionText
- MultilineContent

#### Tab Components (6 components)
- TabsWithIconBar
- TabWithIcon
- Tabs
- Tab
- TabList
- TabContent

#### Camera Components (1 component)
- CameraPanels

#### Misc Components (10 components)
- Tag
- TagList
- Icon
- StatusIcon
- Spinner
- BasicSearchInput
- DebouncedSearcher
- Pagination
- MediaBox
- ActionsBar

#### Chip Components (4 components)
- ChipBar
- ChipButton
- ChipDropdown
- ChipZoneBreak

#### LineUI Components (3 components)
- LineUI
- LineUIVideo
- LineUIRTC

> An HLS variant, `LineUIVideoHLS`, is published from a separate subpath entry point:
> `import { LineUIVideoHLS } from 'scorer-ui-kit/hls';` (requires the optional `hls.js` peer).

#### Context/Providers (2 components)
- ModalProvider
- NotificationProvider

#### Other (1 component)
- WebRTCClient

## Key Hooks

The library also exports 13 custom hooks
Note: Hooks must be used within the appropriate providers (ModalProvider, NotificationProvider, ThemeProvider).

- **useModal** - Modal management
- **useNotification** - Notification system
- **useMediaModal** - Media modal for images/videos
- **useThemeToggle** - Theme switching for dark/light mode (use at App.tsx level)
- **useTitle** - Document title management
- **useCopyToClipboard** - Clipboard operations
- **useClickOutside** - Click outside detection
- **useInterval** - Interval management
- **usePoll** - Polling functionality
- **useTo** - Navigation helper
- **useMediaQuery** - Custom hook that tells you whether a given media query is active
- **useBreakpoints** - Get a set of boolean representing which breakpoint is active screen
- **useLocalStorage** - Persists a value in local storage by key
