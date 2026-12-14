---
name: dev-store-screenshots
description: "Use when making, redoing or uploading app store screenshots or a feature graphic for a mobile app (Google Play phone screenshots, App Store 6.9-inch iPhone and 13-inch iPad pages, a Play feature graphic), when an app was redesigned and its store listing still shows the old look, or when a store listing change is uploaded in Play Console or App Store Connect. Covers a pipeline that regenerates the pages from source (web export of the app, fixture data instead of a live backend, 3x phone or 2x tablet captures, an HTML frame scaled to each store size), the Play Console steps that silently lose work (unsaved drafts, upload order, the owner's declarations) and the App Store Connect steps (a released version's screenshots are locked, per-device slots)."
version: 1.1.0
---

# Store screenshots

## Extension counterpart

Before doing anything else, check the available skills for one named `dev-store-screenshots` in a plugin called `agency-<ext_name>` (for example `agency-extension:dev-store-screenshots`). If one exists, load it now and follow it together with this skill; where the two differ, the counterpart wins. With several, the last one wins; the `context-management` skill gives the order. If none exists, carry on with this skill's defaults.

## When to use this skill

- New or redone store screenshots, for any store size, or a Play feature graphic.
- The app was redesigned and the listing still shows the old screens.
- Uploading screenshots or a feature graphic to Play Console.

For React Native on web itself (exporting, screens that never scroll, fonts), `dev-react` §14 holds the details; this skill links to it.

## 1. Build pages from source, not by hand

Pages made in a design tool go stale with the next redesign. Keep a small folder in the app's repository (for example `store-listing/`) that rebuilds every page with one command (`npm run store-listing`), and commit its sources: the build script, the page list, the fixtures, the frame and its fonts and images. Generated captures and pages may be committed too, so a reviewer sees them in the PR.

| Piece | What it is |
|---|---|
| Web export | The app itself, exported for web (`dev-react` §14 for React Native), served by a tiny static server. Real screens, no mockups. |
| Fixtures | Made-up sample data: a sample member, sample orders, a few generic banners. Never a real customer's name, number or photo. Public data (store addresses, brand names) may be real. |
| Fetch mock | A script injected into the exported `index.html` before the app bundle. It wraps `fetch` and answers the app's API paths from the fixtures (one route per method and path; log any path with no fixture). A query parameter picks the state (`?mode=member`, `?mode=guest`). |
| Page list | One entry per page: id, state, the steps to reach the screen (taps, scrolls, typed sample input), background theme, headline and sub line. |
| Captures | A phone viewport at `deviceScaleFactor: 3` (for example 412×893 → 1236×2679), one PNG per page. |
| Frame | One HTML page that shows a capture inside a phone frame under the headline, designed on a fixed grid (1080 wide). The script screenshots it at each store size. |

Rules that saved time:

- **Wait out transient UI.** A toast or a loading spinner in a capture ruins the page. After each step wait for the screen's own content, then for any toast to leave (a fixed wait of a few seconds is fine for a toast).
- **Scroll the right element.** On web the page's scroll container is usually an inner element: find the ancestor with `overflow-y: auto` or `scroll` and scroll that.
- **Zoom the frame, don't redesign it.** For another store size, set CSS `zoom` on the root to `width / 1080` and let a taller page grow the phone (`--k = min(max((height − top − bottom) / phoneHeight, 1), 1.3)`), never shrink it. One frame then serves 1080×1920 and 1320×2868.
- **A frame per platform.** A query parameter switches the frame's details (Android punch-hole camera and status bar, or iPhone Dynamic Island and its time format). Ask which one the user wants before rendering App Store pages: an Android frame on the App Store looks wrong.
- **A tablet is its own capture, not a zoomed phone.** For iPad pages, capture the app at the tablet's own viewport (iPad 13": 1032 × 1376 points at `deviceScaleFactor: 2`, which is exactly 2064 × 2752) and give the frame a tablet variant (thin even bezels, a status bar with the time and date). A phone capture on a 3:4 page looks wrong and is not what iPad users see.
- **Check every page.** Size, colour space (sRGB), file size against the store limit, and look at each one before reporting.
- **Look for repeated pages on a tablet.** A screen that scrolls on a phone often fits a tablet's height, so steps that "scroll to a heading" end at the same maximum scroll and two pages come out nearly the same. Compare the pages side by side, and tell the user which ones repeat (keep them for the same order as the phone pages, or drop one) before uploading.
- **A feature graphic is one more page** in the same folder (`feature.html`, 1024×500 for Play) built from the same captures, so it changes with the app.

## 2. Store sizes

| Store asset | Size | Notes |
|---|---|---|
| Google Play phone screenshots | 1080×1920 is a safe choice (9:16 portrait) | 2 to 8 pages, PNG or JPEG, under 8 MB each, no transparency. |
| Google Play feature graphic | 1024×500 | PNG or JPEG, no transparency. |
| App Store 6.9-inch display | 1320×2868 | Portrait. Smaller iPhone sizes can be scaled from it by App Store Connect. |
| App Store iPad 13-inch display | 2064×2752 (2048×2732 also accepted) | Portrait. Required when the app supports iPad (`ios.supportsTablet`). App Store Connect uses it for every iPad size. Capture at 1032×1376 at 2x. |

Check the store's current requirements before rendering when the task names a size that is not in this table.

## 3. Uploading to Play Console

Uploading and publishing is public: do it only after the user's explicit yes to the pages you showed.

- **Upload order is random.** Files picked together in one upload land in the listing in any order. Remove them from the listing, then in the asset library tick them one by one in the order wanted (01, 02, …) and press **Attach to listing**. Check the order on the listing before saving.
- **Edits are a draft until saved.** Changes to the main store listing stay a draft until you press **Save** on that page (or on its review step where Play shows one). Leaving or reloading the page before that drops them without a warning. Save before you navigate anywhere else, including to Publishing overview to send the change for review, or to another page to answer a question.
- **Declarations are the owner's.** Play may ask, at save or send for review, for a declaration about AI-generated assets, a trader status or similar. These state facts about the owner or the business: stop and ask the user to make them. Never tick them.
- **Send for review.** With managed publishing off, an approved change goes live by itself; with it on, the user publishes after approval. Say which applies, and check the live listing after approval before calling the task deployed.

## 4. Uploading to App Store Connect

Uploading is public once the version is approved: do it only after the user's explicit yes to the pages you showed. Sending a version for review is a separate yes.

- **A released version's screenshots are locked.** Once a version is Ready for Distribution (or waiting for review), its media is greyed out. New screenshots go on the next version: the **+** beside "iOS App" in the app's sidebar creates it (Prepare for Submission) with the previous version's media copied over. Sending that version to Apple needs a build with the same version number, so say whether one exists, and bump the app's version (for Expo: `expo.version` in `app.json`, and any release channel tied to it) when the user wants it.
- **The device tab decides the slot.** Under App Previews and Screenshots, pick the device tab first (iPhone, iPad 13" display, …). The page has one file input; it uploads into whichever tab is open. Look at the tab again before uploading.
- **"Remove All" clears only that device** for the current localization. The files stay in the app's Asset Library, so removing old pages loses nothing.
- **Uploads save straight away and keep their order.** Files chosen together land in the order chosen; there is no Save step for screenshots (the page's Save button stays disabled). Reload the page and check the count, order and that the other devices' pages are unchanged.
- **A blank Apps list** is a loading glitch: open `https://appstoreconnect.apple.com/` instead of `/apps` and go on from the list there.
