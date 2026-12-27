---
name: dev-ui-ux
description: This skill should be used before and after building new UI (a new page, screen, component or visibly changed layout) — to show the user a mockup first and to run a cheap browser smoke check afterwards — and when the user asks about UI/UX best practices, frontend UI implementation, interactive affordances, micro-interactions, motion/animation guidance, accessibility for interactive elements, or improving interactive feedback (including hover and focus states), and whenever an action button (save, delete, edit, cancel, export, a workflow step) is added or changed, so it gets the icon of its intention from one registry, and whenever a sidebar, menu group, accordion or other collapsible region is built or changed, so it animates open and shut and a new sidebar starts collapsed, and whenever a left sidebar can shrink to icons, so it keeps every link reachable, slides between full and rail and opens over the page while the mouse rests on it, and whenever a settings area is built, gets another page or its menu has grown long, so its pages are grouped by scope with tabs, and whenever a table that holds another table (a detail row) is restyled, so the inner one keeps its look. Provide practical, implementation-focused guidance for visible feedback, performance, and accessibility.
version: 1.10.0
---

# UI/UX Best Practices — Hover & Clickable Feedback

## Extension counterpart

Before doing anything else, check the available skills for one named `dev-ui-ux` in a plugin called `agency-<ext_name>` (for example `agency-extension:dev-ui-ux`). If one exists, load it now and follow it together with this skill; where the two differ, the counterpart wins. With several, the last one wins; the `context-management` skill gives the order. If none exists, carry on with this skill's defaults.

## Building new UI

These two steps apply whenever you build new UI: a new page, screen, dialog or component, or a visibly changed layout. They don't apply to a change with no visible effect, or to a fix that leaves the layout as it was (a typo, a colour value).

### Before: show a mockup

Before writing the UI code, show the user a mockup and wait for their go-ahead or changes.

- Make it cheap: one static HTML file (or an Artifact, or an image), with the project's existing styles and real-looking sample data where you can. It shows layout, content and the main states (empty, loading, error) that matter; it is not the implementation.
- Show it the way this environment allows: an Artifact, a file sent to the user, or a screenshot. If none of these is possible, describe the layout in a short text sketch and say why there is no visual mockup.
- **Draw every action button with its icon** (see "Action buttons: an icon each"), so the user approves the icons together with the layout.
- Show only the controls and states the request needs, and only edit paths that exist today (see `dev-guidelines`, "Stay inside the current flow"). Never add a control for something the product cannot do yet.
- **Build the mockup on the app's real stylesheet** (copy its tokens and component rules, light and dark), with the real sidebar or shell around the page, so the user judges how the new part stacks on what exists. Outline what is new (a dashed accent outline) and leave everything else as it is today. Include the states that decide the design: each role that sees a different page, the phone width, and the dialog or empty state.
- **When the request changes navigation** (a menu name, a group, a tab), show the options side by side as sidebars, say which you recommend and why (group by job and by who uses it, no group for one link), and keep the old name as an option, with the cost of each (specs, videos, guides that name the label).
- **When two lists merge into one**, show the mix, each source on its own, and the roles that see only one source; say which filters belong to which source and hide the rest in the mix.
- Skip the mockup only when the user explicitly asks to skip it (for example "no mockup", "just build it"). That skip covers the request it was given for, not later ones.

### After: a cheap smoke check in a real browser

After building the UI, look at it once in a real browser to catch visible bugs. This is not the `test:e2e` suite and not a click-through of every flow; keep it to a few seconds of tool time.

1. Start the app (or its preview with sample data) and run one short Playwright script that, for each new or changed page only:
   - loads it at a phone width (390 px) and a desktop width (1280 px), with `deviceScaleFactor: 1`;
   - records console errors and failed requests;
   - checks for horizontal overflow (`document.documentElement.scrollWidth > innerWidth`);
   - saves one screenshot per width.
2. Look at the screenshots once, for broken layout, overlapping or cut-off text, missing styles or images, and unreadable contrast.
3. If you find a bug, fix it immediately, in the same piece of work, then re-run the script for that page only. Don't report the UI as done while a bug you found is still open.
4. Look for text buttons without an icon: list every visible `.btn` (or the project's button class) with text and no `svg`, and add the missing icon through the registry (next section). A button that is only an icon, a link, a tab or a chip is not an action button and is skipped.
5. Keep the screenshots and the script out of the commit.
6. Search the scripts. When you add or rename a button, link or label, grep the browser specs and scripted recordings for the same name. Matching by a name substring breaks when a new "Delete photo" button appears next to "Delete", or a second "Settings" link next to the first. Scripts select by exact name or by `href`/role, and are fixed in the same change.

How this fits the other skills: the smoke check finds bugs, it does not verify the change. Verification is still the `test:e2e` run that `token-saver` and `dev-init-project` (section 5) define, and the spec for the new UI is still written there. Their rule "do not open a browser to verify" is about verification and doesn't forbid this check; for the smoke check itself, this skill wins.

## Action buttons: an icon each, one icon per intention

Every button that does something (save, cancel, delete, edit, print, refresh, export, a workflow step) carries an icon next to its label, and the same intention has the same icon on every page of the app. A user learns each icon once; two icons for one action, or one icon for two actions, make the app read as unfinished or misleading.

- **One registry.** Keep one map from intention to icon in the project (for example `ACTION_ICON = { save: "save", remove: "trash", cancel: "ban", … }`) and one small component (`<ActionIcon action="save" />`) that reads it. Every action button uses the component. Nobody picks an icon name by hand in a button.
- **One intention, one icon.** The same intention (every "save", every "remove a line") shows the same icon everywhere. Words that differ but mean the same thing (Simpan / Save changes) share one intention. A different intention never shares an icon; when two really are the same action, list the second as a documented alias of the first, not as a separate icon.
- **Search before you add.** Before a new button, look the intention up in the registry and reuse it. Only when it is not there, add the intention to the registry (and to the project's icon table in its README) first, pick an icon no other intention uses, and then use it.
- **Pick the icon for the action, not the screen.** The icon says what the click does: a destructive confirm uses the icon of the destructive action (remove, cancel), not the generic "confirm" check. Keep the icon before the label (an arrow for "next" after it), small (about 14 px), `aria-hidden`, so the button's accessible name does not change and scripts that select by name keep working.
- **What does not get one.** Icon-only buttons (a close X, a menu button), plain links, tabs, chips and status icons (alert, info) are not action buttons; they keep their own.
- **Keep it true.** Add a unit test that every icon in the registry exists and that no two intentions share an icon (aliases excepted), and a browser check that walks the pages and fails on a text button without an icon. When the project writes its own rules file, say in one line that action buttons use the registry.

## A responsive breakpoint follows the width the content gets

Choose the breakpoint at which a bar, a row of buttons or a table stops fitting from the width the content really has, not from the device class. A labelled action bar fit at 1440px and at 390px and still overflowed at 820px, because a 240px sidebar left only about 500px of main width. A tablet is not "desktop minus a little".

- Measure the available width of the content area (the page minus the sidebar), and switch the dense form (icons only, a menu, cards) at the width where the longest realistic content stops fitting. Keep the accent action labelled when the rest turns icon only.
- Keep a layout test at tablet width (820px) next to phone and desktop for every page with a bar or a wide row: assert the page does not scroll sideways and that touch targets are big enough. A check at two widths misses the middle one.

## A table inside a table: child selectors

A table that holds another table (a detail row that opens under a row, a breakdown inside a cell) is styled with child selectors: `.report > thead > tr > th`, `.report > tbody > tr.row > td`, `.report > tfoot > tr > td`. A descendant selector (`.report td`, `.report th`) also reaches every cell of the inner table, so a border or an alignment meant for the outer table quietly changes the detail too.

- Write new rules for the outer table with child selectors, even when its old rules are descendant ones; leave the old rules alone unless the request is about them.
- When the request says the inner table stays as it is, the browser test checks one of its cells still has the old style (for example `border-right-width` is `0px`).

## Collapsible groups: they animate, and a new sidebar starts collapsed

A sidebar group, accordion or any other region that opens and shuts **always slides**; toggling `hidden` or `display: none` alone makes the menu jump and is not done. This is the default for every sidebar the project builds or changes, and the user does not have to ask for it again.

- **How (CSS only, no height measured in script).** Wrap the links in a container that is a grid with one row: `grid-template-rows: 1fr` open and `0fr` closed, an inner wrapper with `overflow: hidden; min-height: 0`, and a transition of about 200 ms (`cubic-bezier(.2,.9,.2,1)`) on `grid-template-rows` and `opacity`. This is the one allowed way to animate height; the "animate transform and opacity" advice below is for everything else.
- **Closed means gone for the keyboard.** The closed container gets `visibility: hidden` (with the transition delayed by the duration, so it hides after the slide) and the `inert` attribute, so its links leave the Tab order and the accessibility tree. Keep `aria-expanded` and `aria-controls` on the toggle.
- **The chevron turns in step** with the same duration and easing.
- **No animation on first paint.** Render each group in its final state; the transition only runs on a later change, so nothing slides when the page loads.
- **`prefers-reduced-motion: reduce` switches instantly** (no transition on the container or the chevron).
- **Details that break otherwise:** the inner wrapper clips a focus ring, so give links an inset outline (`outline-offset` negative); put the space above the first link on the first child, not as a grid gap, so a closed group has no leftover gap; keep 44 px touch targets on the phone.
- **Starts collapsed.** With no saved preference, every group starts collapsed except the one holding the current page, which is always open. A **saved preference is always kept**: "no preference" (nothing stored, unreadable or invalid storage) is different from an empty saved list ("the user opened everything"), which is a preference too. Store it per browser with every storage access in try/catch, and let the first click save the whole state. If the user asks for a different default, follow that.
- **Show it in the mockup** (see "Before: show a mockup"): the default, one group opening and the reduced-motion behaviour.
- **Tests.** A unit test for the state rules (nothing stored, `[]`, a list, bad JSON, blocked storage, the active group). Browser specs that touch a sidebar link call **one shared helper** that expands every group first; one spec checks the collapsed default, a toggle, the kept choice after a reload and reduced motion. Scripted recordings that click menu links do the same after sign-in.

## A sidebar that shrinks to icons: hover opens it over the page

From the width where the sidebar sits beside the page, the user can shrink it to an **icon rail** and get the width back for the page. The rail is the default every project gets when it builds or changes such a sidebar; the user does not have to ask for it again.

- **One toggle, next to the brand** ("Collapse menu" / "Expand menu", or the app's own words), with `aria-expanded` and `aria-controls` pointing at the nav. Below the sidebar breakpoint the toggle is hidden and the phone menu works as before.
- **The rail is about 64 px.** Group labels, the brand text and the user's name go; group separators become a thin line; every link keeps its icon, centred, with a 44 px target on touch screens. Buttons in the footer (sign out, update) turn icon only.
- **Collapse, expand and peek always slide.** Jumping between the full sidebar and the rail is not done; this is the default and the user does not have to ask for it again.
  - **How (CSS only, no width measured in script).** The grid column that holds the sidebar and the sidebar's own width both transition for about 200 ms (`cubic-bezier(.2,.9,.2,1)`, the same easing as the collapsible groups), so the page column follows in the same movement. A peek slides the sidebar's width over the page; the page column stays where it is.
  - **The words fade, they do not vanish.** Brand text, group labels, the user's name and footer button labels go through `opacity` (and a clip by the sidebar's `overflow: hidden`) instead of `display: none`, so nothing wraps or jumps halfway; `white-space: nowrap` on them. The link names stay in the DOM (see the next point).
  - **No animation on first paint or reload.** Render the saved state as it is; the transition only runs on a later toggle or peek.
  - **`prefers-reduced-motion: reduce` switches instantly** (no transition on the column, the width or the words).
  - Keep the 44 px touch target, the focus ring and the keyboard peek working while it moves.
- **Every link keeps its name**: a `title` tooltip while it is a rail, and the text itself stays in the DOM, visually hidden, for screen readers. Never `display: none` the label.
- **Hover opens it over the page ("peek").** When the mouse rests on the rail for about 150 ms it opens to its full width **on top of the page** (the grid column stays 64 px; the sidebar gets `position: relative`, a `z-index` above the sticky top bar and a shadow), and it shrinks back about 250 ms after the mouse leaves. The page never moves, so nothing under the pointer jumps.
  - Mouse only: listen to `pointerenter`/`pointerleave` and act only when `event.pointerType === "mouse"`. On a touch screen a tap must follow the link, not open the rail.
  - The keyboard gets the same: Tab into the rail (`:focus-visible` on the focused element) opens it at once, focus leaving it (check `relatedTarget` is outside) or **Escape** shrinks it.
  - Following a link closes the peek. While peeking, drop the tooltips (the names are visible).
  - Peeking is not a saved state: only the toggle changes the preference.
  - Write the hide rules as `.sidebar.is-collapsed:not(.is-peek) …`, so one class brings the whole full sidebar back while peeking.
- **The choice is saved per user**, in `localStorage` under a key that includes the signed-in user's id, read and written in try/catch (blocked storage or bad JSON means "not set"). A reload keeps it.
- **Another panel that pushes the page** (a chat or details sidebar on the right) takes its own grid column; the rail's column is independent of it.
- **Show it in the mockup**: the full sidebar, the rail, and the rail peeking over a page, and say that collapse, expand and peek slide.
- **Tests.** Browser specs: shrink, the rail's width, link names as tooltips, the kept choice after a reload; hover a link and see the full width and the names while the page's left edge stays put; move away and it shrinks; Tab in opens it and Escape shrinks it. Check the motion too: the computed `transition-duration` of the shell is non-zero after a toggle and `0s` with `reducedMotion: 'reduce'` emulated, the final widths are the full and the rail width, and a reload with the rail saved starts without a transition. Prove the slide by sampling **every animation frame inside the page** (`requestAnimationFrame`, collecting the sidebar's width and the page's left edge): a frame exists that is neither the full width nor the rail, the page's left edge equals the sidebar's edge in every frame of a toggle, and in a peek the page's edge never moves. A screenshot or a fixed sleep proves nothing, and an older spec that reads a width right after a toggle is flaky now: it waits with `expect.poll` for the final width.

## Settings: a few groups by scope, their pages as tabs

A settings area with more than about six pages is not a flat list of links. The sidebar (or settings menu) shows a **few groups**, and the pages of a group are **tabs**. This is the default for every project; the user does not have to ask for it again. It applies when you build the area, and when one more page would make the flat list longer than that: propose the grouping then, with a mockup, instead of adding the link.

- **Group by what a setting applies to**, so every new page has one obvious place:

  | Group | Holds | Examples |
  |---|---|---|
  | General | The whole organization | company profile, email server, holidays |
  | Users & access | People and what they may do | users, roles |
  | Modules | One business module each, in the order of the main menu | invoice, point of sale, visit reminders |
  | A subject that cuts across modules | Everything about that subject, once it has two pages | AI (model, memory, log), integrations |

- **Offer grouping by business area as the second option** (Finance, Customers, System). It suits an organization where different people own each area. Recommend scope unless the project shows that split.
- **No group for one page**: it goes in the nearest scope. When a group passes six tabs, split it by business area.
- **The group's name is the page title, the tab names the page.** The page drops its own title; its button (add, invite) stays at the top right. The page's fields and behaviour do not change.
- **Every page keeps the address it has today** (`/settings/email`). Never put the group in the path (`/settings/general/email`) and add no redirects for it: the group is a matter of the menu, so a page can move to another group later without breaking a link. A tab is a link to that address, so bookmarks, back, reload and open in a new tab work. The menu item opens the first tab the user may see, and stays lit on all of the group's tabs and on the detail pages below them.
- **Permissions decide what shows.** Hide a tab the role may not open, hide a group without tabs, and show no tab row when one tab is left.
- **Tabs that open pages do not look like pills that filter a list** (underlined, for example): a settings page can hold a filter of its own. Mark the open one with `aria-current="page"`.
- **On a phone the tabs stay on one row** that slides sideways, 44 px high, with the open tab scrolled into view.
- **One definition holds the groups and their tabs.** The menu, the tab row, the redirect of the settings root and the highlight all read it, so a new page is one line and one route. Draw the title and the tabs in one shared layout route: the row stays mounted and keeps the keyboard focus while the page below changes.
- **Update every text that names a page's place** ("Settings › Email" becomes "Settings › General › Email"): messages, links, docs, an AI assistant's instructions and tool descriptions, scripted recordings and guides. Search for the old path.
- **Show it in the mockup**: today's list and the options side by side, the recommended one clickable, the phone, and what a role with two tabs and a role with one tab see.
- **Tests.** Unit: the groups and their order, the tabs a role sees, the first permitted tab, the highlight on every page. Browser: every old address opens the right group and tab, a refused page shows no tabs, back works, and no sideways page scroll at phone and tablet width.

## Hover and clickable feedback

Purpose: Ensure consistent, accessible, and pleasant micro-interactions by requiring visible hover feedback for clickable elements and recommending smooth, respectful animations.

When to use:
- This skill should be used when the user asks about UI feedback, hover states, clickable affordances, interactive micro-interactions, or requests guidance on animation, motion, or accessibility for interactive components.

Guiding rule
- Every clickable element must give visual feedback when hovered. Smoothly animated feedback is preferred, but always respect user motion preferences and accessibility needs.

Recommendations
- Provide a clear, perceivable hover state for buttons, links, controls, cards, and other interactive elements.
- Prefer GPU-accelerated properties (transform, opacity) for animation to preserve performance and avoid layout thrashing. The exception is a collapsible region, which animates through `grid-template-rows` (see "Collapsible groups").
- Use short durations (100–200ms), with ~150ms as a practical default. Use gentle easing (e.g., cubic-bezier(.2,.9,.2,1)).
- Respect `prefers-reduced-motion` and disable or simplify animations for users who opt out.
- Ensure hover feedback is not the sole cue; include focus-visible and active/pressed states for keyboard and touch users.

Practical examples

Example: primary button (accessible, animated)

```css
.button {
  transition: background-color 160ms cubic-bezier(.2,.9,.2,1),
              transform 160ms cubic-bezier(.2,.9,.2,1),
              box-shadow 160ms ease;
  will-change: transform, box-shadow;
}

.button:hover,
.button:focus-visible {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.08);
  background-color: #1e40af; /* stronger contrast on hover */
}

/* Respect user preference for reduced motion */
@media (prefers-reduced-motion: reduce) {
  .button {
    transition: none;
    transform: none;
  }
}
```

Links
- Provide a visible underline or color transition on hover and ensure the contrast meets accessibility guidelines. Example: `a { text-decoration-skip-ink: auto; transition: color 140ms ease; }`.

Cards & interactive regions
- Use a subtle lift (translateY(-2px) + soft shadow) or a highlight outline on hover to show interactivity.
- For touch-first contexts, provide an immediate press/active state (background tint or ripple) — do not rely on hover.

Accessibility & keyboard
- Implement `:focus-visible` styles that mirror hover styles so keyboard users receive the same feedback.
- Do not use color alone to indicate interactivity; combine color with movement, underline, shadow, or an icon state change.
- When a wrapper draws the focus ring (for example `.field:focus-within` around a textarea), the element inside must not draw a second one. A global `:focus-visible { box-shadow: … }` also hits the inner element, and `outline: none` does not remove a box-shadow, so a square ring shows inside the round one. Reset both on the inner element's `:focus-visible` (`outline: none; box-shadow: none`), and check in a browser spec that the inner element's computed `box-shadow` is `none` on focus while the wrapper's is not.

Performance and best practices
- Animate transform and opacity where possible; avoid animating layout properties (width/height/top/left) in critical paths.
- Limit heavy box-shadows and large blurs; use subtle shadows for hover affordance.

Testing checklist
- Verify hover, focus, and active states for all interactive elements.
- Test with keyboard-only navigation and screen reader on/off to confirm affordance and semantics.
- Test with `prefers-reduced-motion: reduce` enabled to ensure no disruptive motion.
- Validate color contrast for hover states.

Common pitfalls
- Relying solely on color changes (fails color-blind users).
- A square focus ring inside a rounded field: the global ring reaches the inner element because only its `outline` was reset.
- Long, slow transitions ( > 300ms ) that feel laggy.
- Animating properties that force layout and cause jank.

Examples of prompts to use this skill
- "Make the hover state for primary buttons more visible and accessible."
- "Add hover feedback to all clickable cards and ensure keyboard focus matches hover styles."
- "Suggest an accessible animation for link hover that respects reduced-motion."

References
- Prefer short, actionable examples and include code snippets where helpful.
