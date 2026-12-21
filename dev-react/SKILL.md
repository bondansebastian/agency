---
name: dev-react
description: "Use when writing, reviewing, refactoring, or splitting React components, hooks, or their props and types — a new component, a component that has grown too large, state that leaks between components, unclear props, or a question about how to structure React code. Opinionated component architecture: single-responsibility splits, colocation, state isolation, explicit props, re-exported types, naming conventions, and practical file-size targets. Also covers React Native remote images that stay blank on Android (an http:// URL), running a React Native app on web through an Expo web export (screens that never scroll, fonts, fixture data, native-only APIs web still has), moving a React Native or Expo app from JavaScript to strict TypeScript, and web apps opened on a plain-http LAN address (no `crypto.randomUUID` or other secure-context APIs; client-made IDs and idempotency keys), and TipTap rich-text editors (`editor.view` throws before the editor is mounted; set the editable element's attributes through `editorProps.attributes`)."
version: 1.9.0
---

# React Best Practices Skill

## Extension counterpart

Before doing anything else, check the available skills for one named `dev-react` in a plugin called `agency-<ext_name>` (for example `agency-extension:dev-react`). If one exists, load it now and follow it together with this skill; where the two differ, the counterpart wins. With several, the last one wins; the `context-management` skill gives the order. If none exists, carry on with this skill's defaults.

## When to use this skill

Load this skill when you are:

- Reviewing or refactoring an existing React component
- Splitting a large "God Component" into smaller sub-components
- Deciding how to colocate, organize, or name component files
- Applying SRP (Single Responsibility Principle) to React code
- Deciding on component folder structure, state isolation, or prop contracts
- Running a React Native app on web, or finding why it looks right on web and wrong on a device
- Moving a React Native or Expo app from JavaScript to TypeScript
- Building or fixing a TipTap (ProseMirror) editor component

---

## Core Principles

### 1. Single Responsibility Principle (SRP)

Each component should do **one thing**. If a component handles multiple states (loading, error, empty, ready, editing, confirming) it is a "God Component" and should be split.

**Red flags for a God Component:**

- More than ~150–200 lines of JSX/TSX
- More than 3–4 `if`/`switch` branches returning different UI trees
- State variables that are only relevant for one of several render branches
- A component name like `Card` or `Form` that actually covers multiple sub-states

---

### 2. Component Colocation (the Folder Pattern)

When splitting a large component, colocate all sub-components in a dedicated folder named after the root component.

**Structure:**

```text
components/
└── feature-name/
    ├── index.tsx              # Entry point — the "Router" that delegates to sub-components
    ├── types.ts               # Shared interfaces and type aliases
    ├── feature-name-state-a.tsx
    ├── feature-name-state-b.tsx
    ├── shared-sub-component.tsx
    └── ...
```

The `index.tsx` only contains the routing logic (state checks → early returns → delegate). It must not contain any JSX beyond delegation calls.

**Example index.tsx shape:**

```tsx
"use client";
import { useState, useEffect } from "react";
import type { MyComponentProps, Mode } from "./types";
import { MyComponentLoading } from "./my-component-loading";
import { MyComponentError } from "./my-component-error";
import { MyComponentEdit } from "./my-component-edit";
import { MyComponentView } from "./my-component-view";

export type { MyDataType } from "./types"; // re-export shared types for consumers

export function MyComponent({ data, ...handlers }: MyComponentProps) {
  const [mode, setMode] = useState<Mode>("view");

  if (data.status === "LOADING") return <MyComponentLoading />;
  if (data.status === "ERROR") return <MyComponentError data={data} />;
  if (mode === "edit") return <MyComponentEdit data={data} onCancel={() => setMode("view")} />;

  return <MyComponentView data={data} onSetMode={setMode} />;
}
```

---

### 3. State Isolation

Move state into the sub-component that owns it. Do **not** hoist state to the parent/index unless multiple siblings share it.

| State           | Lives in                                             |
| --------------- | ---------------------------------------------------- |
| `isSubmitting`  | The sub-component with the button                    |
| `editTopic`     | `feature-edit.tsx`                                   |
| `previewDraft`  | The sub-component that opens the preview modal       |
| `mode` (router) | `index.tsx` — it decides which sub-component renders |

---

### 4. Props Design

- Sub-component props should be **minimal and explicit**. Pass only what the sub-component uses.
- Callbacks passed to sub-components should be typed at the call site in `index.tsx`:

  ```tsx
  // Good — explicit partial handlers
  <MyComponentEdit onApprove={onApprove} onCancel={() => setMode("view")} />

  // Bad — sprawling prop pass-through
  <MyComponentEdit {...props} setMode={setMode} />
  ```

- Define all interfaces in `types.ts`, not inline.

---

### 5. Re-exporting Shared Types

The `index.tsx` must re-export any types that consumers of the component import, so existing import paths remain unchanged:

```tsx
// In idea-card/index.tsx
export type { ContentIdeaData } from "./types";
export { IdeaCard } from "./idea-card"; // if needed
```

This means consumers that use `import type { ContentIdeaData } from "@/components/ideas/idea-card"` continue to work without changes after the folder split.

---

### 6. Shared Sub-components

Sub-components used by **more than one** sibling (e.g. `ChannelBadges` used in both `idea-card-failed.tsx` and `idea-card-ready.tsx`) should live inside the same folder as a standalone file (e.g. `channel-badges.tsx`), **not** hoisted to a parent folder unless they are reused across multiple feature folders.

---

### 7. File Size Target

| Role           | Target size      |
| -------------- | ---------------- |
| `index.tsx`    | < 50 lines       |
| Sub-components | < 150 lines each |
| `types.ts`     | < 50 lines       |
| Shared utils   | < 80 lines       |

If a sub-component exceeds 150 lines, consider a further split.

---

### 8. Naming Conventions

| Pattern                       | Used for                                             |
| ----------------------------- | ---------------------------------------------------- |
| `{feature}-{status/mode}.tsx` | Status-driven sub-components                         |
| `{feature}-{noun}.tsx`        | Shared UI sub-components (e.g. `channel-badges.tsx`) |
| `index.tsx`                   | Entry point / router only                            |
| `types.ts`                    | All exported interfaces and type aliases             |

---

### 9. "use client" Placement

- Only add `"use client"` to files that use hooks (`useState`, `useEffect`, `useCallback`, etc.) or browser APIs.
- Pure presentational sub-components without hooks do **not** need `"use client"`.
- `index.tsx` needs `"use client"` if it manages router state (e.g. `useState<Mode>`).

---

### 10. Do Not Over-Abstract

- Do not create a generic `StatusRouter` abstraction for one-off component splits.
- Do not extract helpers into a separate `utils.ts` unless they are used in 3+ files.
- `formatTimestamp` can be a module-level function in each sub-component file — duplication is acceptable at this scale.

---

### 11. Portals and nested dialogs

- A portal moves the DOM, not the React tree: React still bubbles synthetic events (`submit`, `close`, `click`, key events) from a portal's content to its React parents. A dialog rendered in a portal from inside another dialog or form therefore reaches the outer `onSubmit` and `onClose`.
- Call `event.stopPropagation()` in the inner dialog's own `onSubmit` (after `preventDefault`) and `onClose`, or the outer form saves and the outer dialog closes together with it.
- A `<form>` must not sit inside another `<form>`. Render the inner dialog in a portal (`createPortal(..., document.body)`), or as a sibling of the outer dialog when the component tree allows it.
- Test the nested case once, by hand or in a spec: Esc and Enter in the inner dialog close or submit only the inner dialog, and the outer form keeps what was typed.

---

### 12. Gotchas on data-heavy screens (lists, threads, dialogs)

Each one broke a real screen or its test once.

- **An `aria-label` on a button makes its children presentational.** An `<img alt="Photo">` inside `<button aria-label="Open photo">` is not found by `getByRole('img')`. Query it with `img[alt="Photo"]`, or drop the `aria-label` and let the image's alt name the button.
- **A list that shows "still loading" items must refetch by itself.** With `refetchOnWindowFocus: false`, an item that is pending (a file the server is still downloading) never updates. Give the query a `refetchInterval` function that returns a delay only while something is pending, and `false` otherwise, so polling stops by itself.
- **TanStack Query retries a failed load.** A 404 page takes about seven seconds to appear (three retries with back-off). A browser test that waits for "not found" needs a timeout above that, or the query needs `retry: false` for 4xx.
- **After a delete, drop the deleted record's query instead of refetching it.** A delete mutation that awaits `invalidateQueries` for the record's own detail query refetches a row that no longer exists: it answers 404 and retries for about seven seconds, so the redirect to the list or parent waits. In `onSuccess` call `queryClient.removeQueries({ queryKey })` for the deleted record, invalidate only the lists, then navigate; and give the detail query `retry` off for 4xx.
- **A dialog is unmounted a moment after `close()`.** The `close` event, the state update and the unmount come after the call. A test that asserts "the secret is gone from the page" right after clicking Done checks too early: poll (`expect.poll`) instead of reading once.
- **Tables that become cards on a phone hide their column headers.** Assert on the cell (`[data-label="Number"]`) instead of the `columnheader`, and give every non-primary cell a `data-label`.
- **A control that shows a filter or tab only some roles may use** (a source tab, a number picker) renders from data the role may read, not from the role alone: with one source left there is nothing to choose, so show no control and keep the page as it was before the second source existed.
- **A list of two sources with one title** needs a `title` rule written once (saved name, then profile name, then phone number, then the provider's id) and used by the row, the thread and the delete dialog, so the three never disagree.

---

### 13. React Native: remote images that stay blank on Android

- **Check the URL's scheme first.** Android 9+ blocks cleartext (`http://`) traffic by default, and `<Image>` then fails silently: an empty box, no error on screen. iOS (App Transport Security) and web may still show the same URL, or an older build with a lower target SDK did, which hides the cause.
- **Fix the URL, not the platform.** Make the server return `https://` (see `devops-coolify` for a proxy that is not trusted). As a client-side guard, upgrade `http://` to `https://` in one small helper before the URL reaches `<Image>` or `Image.prefetch`, and use the upgraded URL as the cache key too. Do not turn on cleartext traffic for the whole app (`usesCleartextTraffic`).
- **Test it:** a unit test that renders the item with an `http://` URL and asserts the `<Image>` source is `https://`.

---

### 14. React Native on web (an Expo web export for smoke checks or screenshots)

- **Export only for the run.** `npx expo export --platform web --output-dir <dir>` needs `"web"` in `app.json`'s `expo.platforms`. If the app does not ship on web, add it in the script that exports and restore the file afterwards (also when the export fails), so `app.json` never changes in a commit.
- **Screens that never scroll.** React Navigation's stack card on web is styled `min-height: 100%`, so the card grows with its content: a `ScrollView` never scrolls and a bottom tab bar ends up below the fold. On a phone the card has the screen's height. For a web capture or check, pin it to the viewport: for every CSS rule whose `minHeight` is `100%`, set `height: 100%` too. The styles are injected after load, so run the fix in a short loop (every 100 ms for the first seconds), not once.
- **Fonts.** react-native-web asks for the platform's system font family (`Roboto` for an Android look). When the machine has none, map that family to a bundled font with an `@font-face` rule in the exported `index.html`; otherwise text widths differ from the device.
- **Data.** Answer the app's API calls from fixtures with a `fetch` wrapper loaded before the bundle, instead of a live backend: see `dev-store-screenshots`.
- **Web keeps APIs that native dropped.** react-native-web still exports helpers that React Native itself removed (for example `StyleSheet.absoluteFillObject`, gone from React Native 0.88 on native: a spread of it adds nothing, so an image or overlay gets no size on the phone). A web smoke test or web screenshot then looks right while the device is wrong. When a style is fine on web and broken on a device, check that every `StyleSheet` member and RN API the component uses exists in `react-native`'s own exports (`node_modules/react-native/Libraries/StyleSheet/`), and use what is there (`StyleSheet.absoluteFill`, or the explicit `position: 'absolute'` and edges). Say that the device check is still open.

---

### 15. Moving a React Native or Expo app to TypeScript

- **Config.** `tsconfig.json` extends `expo/tsconfig.base` with `strict: true`, and `npm run typecheck` is `tsc --noEmit`, added to the repo's required checks. Add `typescript` and `@types/react` at the versions the SDK expects (`npx expo install`, or the pinned versions when that can't reach Expo). Keep the entry file and Node scripts in JavaScript when they run directly with Node.
- **Rename mechanically first.** `git mv` every file under the app's source folder: `.tsx` when it contains JSX, `.ts` otherwise. Then run `tsc` once and count errors per folder; that count sizes the work and splits it.
- **Shared types before any fixes.** Write the contract first (API response shapes, the Redux root state, action and thunk types, the navigation param list with the global `ReactNavigation.RootParamList` declaration so `useNavigation()` is typed everywhere). Then fix errors folder by folder (core modules, components, screens and containers), in parallel where the `token-saver` skill allows, with the tests last because they depend on everything.
- **Tests without `@types/jest`.** Import the globals from `@jest/globals` (`describe`, `it`, `expect`, `jest`); `jest.mock` hoisting still works. Tests that read source files by path need the new extensions.
- **A library without types** that the app uses for one or two functions gets a small `declare module` file with just those signatures instead of a new `@types` package; note it in the repo's `AGENTS.md`.
- **No `any`, `@ts-ignore` or `@ts-expect-error`.** Use `unknown` and narrowing; cast only where API data enters (the HTTP client, reducer payloads). Type `connect()` with `ConnectedProps`.
- **Behaviour stays the same.** Report every change the types forced (an unused prop dropped, a new null guard) and every bug they exposed but you left alone. Verify with the typecheck, the tests and the app's browser or web smoke check.

---

### 16. Web apps served on a plain-http LAN address

An app opened at `http://192.168.1.10:8480` is not a secure context, so browser APIs that need one are missing there,
while every test on `localhost` passes.

- **`crypto.randomUUID()` is undefined.** For client-made IDs (idempotency keys, temporary row IDs), build them from
  `crypto.getRandomValues`, which works everywhere.
- The same holds for the clipboard write API, service workers and `navigator.mediaDevices`: check for them and fall
  back, or say in the UI that the feature needs https.

---

### 17. TipTap editors: `editor.view` before the editor is mounted

In TipTap 3 (`@tiptap/react`), `useEditor` returns the editor before `EditorContent` has mounted its view. Until then
`editor.view` is a stand-in that **throws** on `dom` and most other members ("The editor view is not available"), so
`editor.view?.dom` does not help. An effect that reads `editor.view.dom` can run first and crash the whole page.

- **Attributes of the editable element** (`role`, `aria-label`, `aria-invalid`, `aria-describedby`, a class) go in
  `editorProps.attributes`, computed from the props in render. TipTap applies them when the view mounts, and `useEditor`
  (with no deps) calls `setOptions` again when the options change, so they follow the props. No effect and no
  `setAttribute` on `editor.view.dom`.
- **Other work that needs the view** (focus, measuring, a DOM listener) waits for it: run it from the editor's `mount`
  event or check `editor.isInitialized` first.
- **Test it:** a browser test that opens the page with the editor and checks the field is there; a unit test with no
  mounted view does not catch it.

