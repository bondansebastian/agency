# Agency

![Plugin](https://img.shields.io/badge/Claude_Code_plugin-agency-0ea5e9?style=for-the-badge)
![Skills](https://img.shields.io/badge/Skills-16-22c55e?style=for-the-badge)
![Format](https://img.shields.io/badge/Format-SKILL.md-f59e0b?style=for-the-badge)

> The working skills of a small software agency, packaged as one Claude Code plugin: Jira and Confluence, estimates and quotations, user documentation, project setup, front-end conventions and DevOps.

## What this is

`agency` is a single [Claude Code plugin](https://code.claude.com/docs/en/plugin-marketplaces) with 16 skills. Each skill is a folder with a `SKILL.md` that tells an agent when to use it and how to do the work. In Claude Code every skill is invoked as `/agency:<skill>`, and typing `/agency` lists them all.

Three ideas hold the collection together:

- **Brand-neutral.** Nothing here names a team, client or brand. A team's own rules live in a separate **extension** plugin (see [Customizing](#customizing)).
- **Nothing stored in a skill.** What a skill remembers for a project lives in that project's `.agents/` folder, in one layout defined by the `context-management` skill.
- **Skills know about each other.** Where two skills overlap, both say which one wins (see [How the skills fit together](#how-the-skills-fit-together)).

## Install

### Claude Code

Add the marketplace once, then install the plugin:

````text
/plugin marketplace add bondansebastian/agency
/plugin install agency@bondansebastian-skills
````

Or in one step (Claude Code 2.1.275 or later):

````text
/plugin install agency --marketplace bondansebastian/agency
````

Update later with `/plugin marketplace update bondansebastian-skills`. A newly installed or updated plugin takes effect in a new session.

### Other agents

Agents that read `SKILL.md` folders can install one skill at a time:

````text
npx skills add https://github.com/bondansebastian/agency --skill <skill-name>
````

Use the name from the catalog below, for example `--skill atlassian-jira`. Skills that store data keep working on their own, and work best with `context-management` installed beside them. Extensions work in Claude Code only.

## Skill catalog

| Skill | Command | Version | What it does |
|---|---|---|---|
| 📚 [Confluence Knowledge Base](atlassian-confluence/SKILL.md) | `/agency:atlassian-confluence` | 1.2.1 | Build and maintain a product-focused Confluence knowledge base that design, engineering, sales and support can all read. |
| 🧭 [Jira](atlassian-jira/SKILL.md) | `/agency:atlassian-jira` | 1.4.0 | View, create and update Jira issues in plain language, through the Atlassian MCP server or the `jira` CLI. Always sets a time estimate on the native Original Estimate field. |
| 🔌 [Atlassian MCP Setup](atlassian-mcp-setup/SKILL.md) | `/agency:atlassian-mcp-setup` | 1.2.1 | Install and configure the Atlassian Rovo MCP server, per project or for many projects, for the user's OS and client. |
| 🪙 [Binance API](binance-api/SKILL.md) | `/agency:binance-api` | 1.0.0 | Binance REST API and official JavaScript SDK knowledge, each fact labeled official, observed or unverified: key types, signing, the read-only key check, what error codes -2014, -2015, -1022 and -1002 meant in practice, the SDK construction that drops the API key header, a signed key check the owner runs on their own machine, and how to read the docs when the site blocks automated fetching. |
| 🗂️ [Context Management](context-management/SKILL.md) | `/agency:context-management` | 3.0.1 | The one layout for customized data: project memory, credentials and extensions. Also creates, installs and troubleshoots an extension on request. |
| 📐 [Dev Guidelines](dev-guidelines/SKILL.md) | `/agency:dev-guidelines` | 1.13.0 | General coding guidelines: ask the user only what the project cannot answer (and check the user's sibling repositories before choosing an approach), stay inside the current flow (design only on what exists today, extras go to a follow-ups list), give a default the user can change each time one API shape (optional field: left out = the stored default, given = exactly that), keep copied contact emails in step with the contact, explain behaviour to the user with concrete cases, judge a "does X support Y?" question against the user's goal (check how the product already meets it, name a real gap separately), keep MCP tools in sync with the code through `@mcp` tags (see [MCP sync](#mcp-sync)), and, when a call to an external service is rejected although everything looks right, compare a working request with the failing one on the wire (a local capture server shows what each client sends) instead of guessing, measure before you optimize (CI logs for the baseline, the same method after, the time between queries and not only slow queries), trace a wrong value to the code that builds it before proposing a config or env change, build a "remember me" login that lasts until logout (a 400-day cookie renewed as it is used), in tests compare database values as numbers or dates, not as the text the database prints, run a formatter or fixing linter only on the files the change touched, and log why an upload is refused (the format the bytes show, the size, the client's type and extension and the decoder's reason, never the content). |
| 🚀 [Init Project](dev-init-project/SKILL.md) | `/agency:dev-init-project` | 1.14.1 | Set up a repository for coding agents: `AGENTS.md` with `CLAUDE.md` and `GEMINI.md` symlinks (and the MCP sync rule), Jira card moves, one branch and one PR for all the work of a session (a stacked branch moved onto `main` once its base is squash-merged), PRs opened only on explicit confirmation, squash auto-merge, the `Tests` and `Deploy` workflows (images built only for the server's architecture on a native runner or cross-compiled in the Dockerfile, and a contract test that also fails on source files whose paths differ only in letter case), a "commit and push" hook is never authority to push a broken or unfinished tree, a Playwright browser test script that stays fast as it grows (other widths run only `@layout` tests, API sign-in, CI jobs per project and shard, a duplicate browser test removed only when an API test still covers it), and, in claude.ai cloud sessions, an offer to script the runtime setup in the environment's setup script. |
| 🧪 [Browser Tests](dev-browser-tests/SKILL.md) | `/agency:dev-browser-tests` | 1.1.0 | Write and clean up Playwright specs that stay fast in any project, new or existing: desktop runs every test and other widths only `@layout` tests, sign in through the API, set up data once per `describe`, one tolerant helper when a change flips a default every spec meets, leave status codes and 403s to the API suite, and remove a duplicate browser assert only when a named API test still covers it. |
| ⚛️ [React](dev-react/SKILL.md) | `/agency:dev-react` | 1.9.0 | React component architecture: single-responsibility splits, colocation, state isolation, explicit props, portals and nested dialogs (their events still bubble to React parents), naming and file-size targets, React Native remote images that stay blank on Android (http:// URLs), React Native on web through an Expo web export (screens that never scroll because of the navigation card's `min-height`, fonts, fixture data, APIs web still has after native dropped them), moving a React Native or Expo app to strict TypeScript (shared types first, `@jest/globals`), and web apps on a plain-http LAN address (no `crypto.randomUUID`: client-made IDs from `crypto.getRandomValues`), and TipTap editors (`editor.view` throws before mount: set the editable element's attributes through `editorProps.attributes`). |
| 📱 [Store Screenshots](dev-store-screenshots/SKILL.md) | `/agency:dev-store-screenshots` | 1.1.0 | App store screenshots and a Play feature graphic rebuilt from source with one command: the app's own web export, made-up fixture data through a `fetch` mock, 3x phone or 2x iPad captures and one HTML frame scaled to each store size (Android, iPhone or iPad frame); store sizes including iPad 13"; the Play Console steps that lose work silently (random upload order, unsaved listing drafts, declarations that are the owner's); and the App Store Connect steps (a released version is locked, per-device slots). |
| 🎨 [UI/UX](dev-ui-ux/SKILL.md) | `/agency:dev-ui-ux` | 1.10.0 | A mockup shown before building new UI (unless the user skips it) and a cheap browser smoke check after it, with any bug found fixed at once; scripts searched for the names of any button or link added or renamed; an icon on every action button, from one registry where the same intention always has the same icon and no icon stands for two intentions; sidebar groups and other collapsible regions that always slide open and shut (CSS grid rows, inert when closed, reduced motion respected) with a new sidebar starting collapsed and a saved preference kept; a left sidebar that shrinks to a 64 px icon rail, always sliding between full and rail (reduced motion respected), and opens over the page on hover or keyboard focus, saved per user; a settings area grouped by scope (general, users and access, modules, a cross-cutting subject such as AI) with the pages of each group as tabs; child selectors for a table that holds another table, so the inner one keeps its look; one focus ring per field (a wrapper's ring is not doubled by the global ring on the element inside it); visible feedback on every clickable element, smooth micro-interactions and accessible motion preferences. |
| ⚙️ [DevOps](devops/SKILL.md) | `/agency:devops` | 1.7.0 | Manage Coolify (MCP server first, `coolify` CLI as fallback) and Oracle Cloud Infrastructure (`oci` CLI, SSH and SCP through a bastion tunnel) in plain language, and verify every deploy against the running app. The Coolify skill also covers troubleshooting: redirect loops behind Cloudflare, http:// links from an app whose proxy isn't trusted, and images with no shell that fail Coolify's own health check. |
| 🧠 [Agent Instructions](docs-agent-instructions/SKILL.md) | `/agency:docs-agent-instructions` | 1.2.1 | Write or refine instruction files for AI agents with no loss of constraints, a machine-parsable structure and few tokens. |
| 📖 [User Documentation](docs-user-documentation/SKILL.md) | `/agency:docs-user-documentation` | 2.6.0 | Write end-user guides in plain language with a screenshot per step, or record a captioned walkthrough video with its manual page (each video in its own output folder; a fast dry run before the full-speed recording; checking that the recording finished and its upload copy is complete), and publish to Notion (upload, send and attach back to back before the upload expires; a smaller upload copy re-encodes the music first). |
| ⚖️ [Legal](legal/SKILL.md) | `/agency:legal` | 1.0.1 | Draft contracts and other legal documents. Requires Anthropic's `legal` plugin, reads Indonesian law from the Pasal.id connector, and applies Indonesian law unless the user names another jurisdiction. |
| 📄 [Estimate](sales-estimate/SKILL.md) | `/agency:sales-estimate` | 1.7.1 | Create and maintain structured project estimate documents under `docs/estimates/`, with a required AI Estimate and indexed Scope, Assumptions and Breakdown sections. |
| 💵 [Quotation](sales-quotation/SKILL.md) | `/agency:sales-quotation` | 1.14.3 | Turn an AI Estimate into a client-facing quotation with a pricing formula remembered per project, and manage the matching Zoho Books estimate. |
| 🪙 [Token Saver](token-saver/SKILL.md) | `/agency:token-saver` | 1.7.0 | Keep coding tasks cheap: plan once in a file, route each piece of work to the cheapest capable model, keep tool output out of the main context, verify with commands, write the shared contract first when tasks run in parallel and cross-test the two real sides of a protocol before reporting, a fresh-agent security review for code that faces the internet, take turns on a shared test database with a lock, run only the e2e specs a change touches, clear job locks a benchmark left before running checks. |
| 💬 [WhatsApp Cloud API](whatsapp-cloud-api/SKILL.md) | `/agency:whatsapp-cloud-api` | 1.0.0 | WhatsApp through Meta's Cloud API, each fact labeled official, observed or unverified: Coexistence and Embedded Signup v5, users without a phone number (BSUID), webhook signature over the raw body and event ordering, media, deleting a person's data, and the App Review and Tech Provider steps with their quirks. |

Skill names are domain-first (`atlassian-*`, `binance-*`, `dev-*`, `docs-*`, `sales-*`) so related skills sort together.

## How the skills fit together

| When | Which skill decides |
|---|---|
| A design, plan, ticket, mockup or question is about to be produced | `dev-guidelines`: ask only what the project cannot answer, and stay inside the current flow. `token-saver`, `dev-ui-ux` and `atlassian-jira` point to it. |
| Code that an MCP tool exposes is changed | `dev-guidelines` holds the rule (update the tools named by the `@mcp` tag in the same change). `dev-init-project` stamps it into a project's `AGENTS.md`. The plugin's commit hook enforces it in Claude Code; see [MCP sync](#mcp-sync). |
| A Jira card moves because of work in a repository | `dev-init-project`. `atlassian-jira` performs the move with no approval and no in-between status, unless the project's memory records an override. |
| A PR is about to be opened | `dev-init-project`: ask the user and open it only after an explicit yes, even when `atlassian-jira` says the work ends in a PR. |
| An instruction file is written or edited | `dev-init-project` decides the file (`AGENTS.md`, never `CLAUDE.md` or `GEMINI.md`). `docs-agent-instructions` decides the wording. |
| A change is browser-verified | `token-saver`: run the app's `test:e2e` script, which holds browser tests only (an API suite there is renamed to `test:api`). A check driven by hand once is scripted before the work is done. Only the specs related to the change run locally; the full suite is left to the PR's `e2e` job, and an `AGENTS.md` note next to the code names its specs. `dev-init-project` sets that script up and has the details. |
| New UI is built | `dev-ui-ux`: show a mockup first (icons on every action button included) unless the user explicitly skips it, and afterwards run a cheap browser smoke check (new pages only, two widths, also looking for text buttons without an icon) and fix any bug it finds. A sidebar group or other collapsible region always animates open and shut and a new sidebar starts collapsed. A left sidebar that shrinks to icons always slides between full and rail, and opens over the page on hover (mouse only) and on keyboard focus. A settings area with more than about six pages is a few groups by scope, with the pages as tabs, and keeps every address. That check spots bugs; verification is still `test:e2e` per `token-saver`. |
| A task finishes in a claude.ai cloud session | `dev-init-project` (section 9): offer to script the runtime setup in the cloud environment, or to add what an existing setup script is missing. Nothing changes without an explicit yes. |
| A call to an external service is rejected although the credentials and code look right | `dev-guidelines` (the wire rule): capture what the failing client sends and compare it with a request that works. For Binance, `binance-api` holds the facts (error codes, signing, SDK construction) and points back to that rule. |
| App store screenshots or a feature graphic are made or uploaded | `dev-store-screenshots` holds the pipeline and the Play Console and App Store Connect steps. `dev-react` (section 14) holds the React Native web export details it uses. |
| A WhatsApp integration is built or debugged, or an app goes through Meta's App Review | `whatsapp-cloud-api` holds the facts and what to avoid; `dev-guidelines` (fake server of the external API) holds how to test it. |
| A quotation is needed | `sales-estimate` produces the AI Estimate first; `sales-quotation` prices it. |
| A contract or other legal document is needed | `legal` drafts it, after invoking Anthropic's `legal:*` skills, with the law read from Pasal.id. `sales-quotation` stops at the quotation. |
| Any skill needs remembered data, a login or a team's rules | `context-management` says where it lives. |

## MCP sync

In a project with an MCP server, an agent that changes code must update the MCP tools that expose that code in the same change. The mapping lives in the code, as a comment tag, so it moves with the code and can be searched and tested:

````text
// @mcp create_invoice, update_invoice     tools that map to the code below
// @mcp none: file download                 deliberately not exposed
````

- The tag sits directly above the route handler, controller method, resolver, or shared schema or type a tool takes as input. Any comment syntax works (`//`, `#`, `*`, `--`, `<!--`). `AGENTS.md` holds the convention only, never a list of routes and tools.
- [`dev-guidelines`](dev-guidelines/SKILL.md) states the rule. [`dev-init-project`](dev-init-project/SKILL.md) stamps it into every project's root `AGENTS.md`, and for a project with an MCP server also asks for a CI check that verifies the tags both ways.
- **The hook** (`hooks/hooks.json`, a `PreToolUse` hook on Bash) runs `hooks/mcp-sync-check.sh` before a `git commit`. It blocks the commit when a changed file carries an `@mcp` tag and none of the files that define that tool changed, or when a tag names a tool that cannot be found. The message names the file and the tools.
- **Escape hatch:** when no tool change is needed (a pure refactor, say), put this line in the commit message: `MCP: unchanged — <reason>`. It stays visible in the commit log. It does not excuse a tag that names a tool that does not exist.
- **Projects without MCP are not affected.** With no `@mcp` tag in the changed files the hook exits silently. It also exits silently outside a git repository, without `jq`, or on any unexpected problem: it never blocks except for the case above.
- The hook runs **only in Claude Code with the `agency` plugin enabled**. Other agents get the `AGENTS.md` rule, and the project's CI is the backstop for everyone. Tags in Markdown files are ignored, so documentation can show the syntax.
- Limits: the hook cannot judge whether a tool update is correct, and it sees the files changed so far, so a `git add` inside the same command as the commit is not visible yet.

## Customizing

Skills take what differs per project or per team from outside this repository. The [`context-management`](context-management/SKILL.md) skill defines how, once, and every other skill follows it.

### Per project: memory and credentials

Skills remember non-sensitive values for a project (a pricing variable, a default language, a Notion target) so they don't ask twice, and save logins only after asking:

````text
<project-root>/.agents/
├── contexts/agency/<skill-name>/MEMORY.md      # written by skills, committed
└── credentials/agency/<skill-name>/            # secrets, never committed
````

`atlassian-jira`, `sales-quotation` and `docs-user-documentation` store memory today; `docs-user-documentation` can also save logins.

### Per team or brand: extensions

An extension is a separate plugin, usually private, named `agency-<ext_name>` (the default is `agency-extension`). For each skill it customizes, it has a skill with the same name: the counterpart.

````text
agency:docs-user-documentation               the public skill
agency-extension:docs-user-documentation     its counterpart
````

- Every skill here starts by looking for its counterpart, loads it, and lets it win where the two differ. With several extensions installed, the last one wins.
- An extension is installed once and applies in every project. Nothing is added to the project.
- A project can switch an installed extension off for a skill with `- **Extension** — none` in that skill's memory.
- Ask an agent to "create an extension for my team" and `context-management` builds one from its templates and explains how to install it.

What a skill reads from its extension is documented in that skill. `docs-user-documentation`, for example, takes a credit and watermark, a cover look, a fixed language, labels and music; see [docs-user-documentation/references/extension.md](docs-user-documentation/references/extension.md).

## Upgrading from older versions

Earlier releases published each skill as its own plugin. Uninstall those and install `agency`.

| Before | Now |
|---|---|
| `jira` | `atlassian-jira` |
| `confluence-knowledge-base` | `atlassian-confluence` |
| `install-atlassian-rovo-mcp` | `atlassian-mcp-setup` |
| `estimate-project` | `sales-estimate` |
| `writing-quotations` | `sales-quotation` |
| `writing-user-guide` | `docs-user-documentation` |
| `agent-instructor` | `docs-agent-instructions` |
| `react-best-practices` | `dev-react` |
| `ui-ux-best-practices` | `dev-ui-ux` |
| `laravel8-guidelines` | Removed |

Memory saved under an old folder name (`.agents/contexts/jira/`, `.agents/contexts/writing-quotations/`, `.agents/contexts/writing-user-guide/`) is moved to `.agents/contexts/agency/<skill-name>/` the first time the skill runs, so nothing has to be re-entered.

## Repository layout

```text
agency/
├── README.md
├── AGENTS.md                   # rules for agents working here; CLAUDE.md and GEMINI.md are symlinks to it
├── .claude-plugin/
│   └── marketplace.json        # one plugin: agency
├── hooks/
│   ├── hooks.json              # PreToolUse hook on Bash
│   ├── mcp-sync-check.sh       # blocks a git commit when @mcp-tagged code changed without its tool
│   └── test-mcp-sync-check.sh  # script test for the hook
├── atlassian-confluence/
│   └── SKILL.md
├── atlassian-jira/
│   ├── SKILL.md
│   ├── README.md
│   └── references/             # CLI commands, MCP tools
├── atlassian-mcp-setup/
│   └── SKILL.md
├── binance-api/
│   ├── SKILL.md
│   └── scripts/                # check-signed-request.sh (signed key check, run by the key owner)
├── context-management/
│   ├── SKILL.md
│   ├── references/             # extension-setup.md
│   └── templates/              # SKILL.md, EXTENSION.md, marketplace.json for a new extension
├── dev-guidelines/
│   ├── SKILL.md
│   ├── references/             # wire-compare.md
│   └── scripts/                # capture-server.mjs (shows what a client sends)
├── dev-init-project/
│   └── SKILL.md
├── dev-react/
│   └── SKILL.md
├── dev-store-screenshots/
│   └── SKILL.md
├── dev-ui-ux/
│   └── SKILL.md
├── devops/
│   ├── SKILL.md                # routes to the platform skills below
│   ├── coolify/                # SKILL.md, LICENSE, scripts/, references/
│   └── oci/                    # SKILL.md, LICENSE, scripts/, references/
├── docs-agent-instructions/
│   └── SKILL.md
├── docs-user-documentation/
│   ├── SKILL.md
│   ├── references/             # extension, language, Notion, video, troubleshooting
│   ├── scripts/                # lib.mjs, record.mjs (video recorder), fast.mjs (dry run)
│   └── templates/              # scenario.template.mjs
├── legal/
│   ├── SKILL.md
│   └── references/             # Indonesian statutes to start from
├── sales-estimate/
│   └── SKILL.md
├── sales-quotation/
│   ├── SKILL.md
│   └── references/             # quotation text, .docx, Zoho Books
├── token-saver/
│   └── SKILL.md
└── whatsapp-cloud-api/
    └── SKILL.md
```

## Contributing

[AGENTS.md](AGENTS.md) holds the rules for changing this repository, for people and agents alike: versioning, the catalog and marketplace sync, skill naming, the extension counterpart section every skill carries, the checks to run, and how changes are merged.

Check a change before opening a pull request:

````text
claude plugin validate .
````

## License

MIT for skill content unless a skill says otherwise. The `devops/coolify` and `devops/oci` skills carry their own `LICENSE` files.
