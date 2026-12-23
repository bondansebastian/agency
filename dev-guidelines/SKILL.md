---
name: dev-guidelines
description: "General coding guidelines for any coding task. Invoke before designing a feature, writing a plan or a ticket, showing a mockup, or asking the user a question about how something should work. Today it holds fifteen rules: ask only what the project cannot answer, stay inside the current flow (no capability the request did not ask for), keep MCP tools in sync with the code (`@mcp` tags), when a call to an external service is rejected although everything looks right compare a working request with the failing one on the wire instead of guessing, test an integration against a fake server of the external API, give a default the user can change each time one API shape (optional field: left out = the stored default, given = exactly that), keep copied contact emails in step with the contact, explain behaviour to the user with concrete cases, before a merge switches a capability on, name what must be settled first, measure before you optimize (same method before and after, and time the gaps between queries, not only the slow queries), before proposing a config or env change as a fix, read the code that builds the wrong value and confirm the setting feeds it, build a \"remember me\" login that lasts until logout with a 400-day cookie renewed as it is used, in a test compare database values as numbers or dates, not as the text the database prints, run a formatter or fixing linter only on the files the change touched, and log why an upload is refused (detected format, size, client type and extension, the decoder's reason; never the content)."
version: 1.13.0
---

# Dev Guidelines

## Extension counterpart

Before doing anything else, check the available skills for one named `dev-guidelines` in a plugin called `agency-<ext_name>` (for example `agency-extension:dev-guidelines`). If one exists, load it now and follow it together with this skill; where the two differ, the counterpart wins. With several, the last one wins; the `context-management` skill gives the order. If none exists, carry on with this skill's defaults.

## When to use this skill

Load it at the start of any coding task, before the first design, plan, ticket, mockup or question. It sets how an agent behaves while it works; it does not replace the project's own instructions (`AGENTS.md`, `CLAUDE.md`) or the user's instructions, which win on any conflict. Other skills (`token-saver` for cost, `dev-ui-ux` for UI, `atlassian-jira` for tickets) point here instead of repeating these rules.

## Ask only what you cannot find

A question costs the user a round trip and shows the agent did not look. Before asking anything, try to answer it from the project: the code, the existing behaviour, the project's instructions, the docs, the tickets, and the user's earlier messages.

- **Follow the existing mechanism.** When the project already does the same kind of thing (how a date is set, how a default is chosen, what a derived record is called, where a setting lives, how a similar step is validated), do it the same way and say so in one line. Never offer the user a choice between "what the project does today" and an invented alternative.
- **Look at the user's sibling projects before choosing an approach.** IF the user has another repository that already solves the same problem (a deploy workflow, a runner type, a webhook call, a config pattern), THEN read how it does it and follow that. It shows what already works on the user's account and plan, which beats a guess about cost or availability. IF the user points to a sibling repository, THEN read it before answering.
- **Decide small things, report them.** A detail with a clear conventional default, or one the user can undo cheaply, is decided by the agent and listed under "decisions an agent made" in the report.
- **Ask only a real decision**: product behaviour, scope, a trade-off with a cost the user owns, or something destructive or irreversible, where the project gives no answer and two sensible answers lead to different results. State the options, recommend one, and give the consequence of each.
- **Never ask the user to explain the project to the agent**, and never ask a question whose answer is already in the conversation. Re-read the messages first.
- **A question the user answers with "follow the current behaviour" was not needed.** Treat that as a correction: next time, look for the current behaviour first.

## Judge against the goal

A question such as "does X support Y?" asks whether the user can reach Y, not whether X has a feature named Y.

1. Write Y down in the user's words (for example "the user can save the receipt as a PDF").
2. Find how the product already meets Y: its own convention, a sibling feature, the existing help text. A route the product already uses for the same goal counts (a print dialog with "Save as PDF" is a PDF download in an app that does this everywhere).
3. Answer yes or no on that basis, with the evidence you checked.
4. Name any real gap separately and label it as a gap, for example a missing way to reopen an old document. Never blur the answer with "partly" because a different mechanism exists that the user did not ask about.

## Stay inside the current flow

A request names what the user wants. A design that adds capabilities the request did not name makes the user review, reject and undo them. "Design the best flow" means the best arrangement of what exists, not extra features.

1. **Write down what exists today** before designing anything that touches an existing object: its states, what can be edited and by whom, which steps and actions it has, how defaults, dates and options are set. Cite where each line comes from (a file, a doc, a ticket). Keep it to a few lines.
2. **Build only on that note.** Every element of the design points to something that exists, or to the user's request. A control, state, operation, setting or edit path that does not exist today is new: leave it out unless the user asked for it.
3. **Extras go to a short "possible follow-ups" list**, outside the scope, the acceptance criteria and the mockup. The user adds one by asking.
4. **Make the smallest change that satisfies the request.** Prefer the existing mechanism over a new one, and one place to configure something over two.
5. **One pass before showing anything** (a design, a plan, a ticket, a mockup): "what here did the user not ask for, and does the current flow already have it?" Remove it or move it to follow-ups.

## Keep MCP tools in sync with the code

In a project that has an MCP server, the code that a tool exposes carries a comment tag: `@mcp <tool_name>[, <tool_name>]` directly above the route handler, controller method, resolver, or shared schema or type that a tool takes as input. `@mcp none: <reason>` marks code deliberately not exposed (a binary download, an upload). The tag works in any comment syntax.

- **When you change code that carries an `@mcp` tag, update the tools it names in the same change**: path, method, input schema, permissions and description.
- **A new route in an area that has MCP tools gets a tool, or `@mcp none: <reason>`.**
- **Never keep the mapping in prose.** `AGENTS.md` holds the convention only, never a list of routes and tools; a list drifts, a tag moves with the code.
- A pure refactor that needs no tool change says so in the commit message with the line `MCP: unchanged — <reason>`.
- In Claude Code with the `agency` plugin, a hook blocks `git commit` when tagged code changed and the tool did not. A project without `@mcp` tags is never affected. Elsewhere the project's CI is the backstop.

## Compare a working request with a failing one on the wire

A remote service rejects a request (an error code, a 4xx) although the credentials, the URL and the code look right, or one client works (curl, a console) and another fails. The error text says what the server understood, not what the client sent. Find the difference on the wire before forming a theory.

1. **Get the real error**: endpoint, error class, HTTP status and the vendor's error code. IF the code maps errors to one generic message and drops these, THEN add one diagnostic log line first: endpoint path, error class, status, vendor code, mapped code and credential lengths. Never log credentials, signatures, URLs with a query string or the vendor's message text.
2. **Get a request known to work**, mirroring the failing one (same endpoint, same signing). The user runs it on their own machine and secrets stay there: read them at a prompt that shows its label, print only lengths and the reply. IF the test differs from the failing request, THEN say what it cannot show before reading its result.
3. **Capture what the failing client sends**: point its base URL at `scripts/capture-server.mjs` (local, fake credentials of the real length) and compare method, path, query parameter names, header names (is the authentication header present, and how long is its value?), content type and body encoding with the working request.
4. **A missing or different item is the lead.** Read how the library builds requests (constructor, configuration wrapper, per-call options) and use its documented entry point. A plain object passed to a low-level class often skips the wrapper that sets headers, timeouts and defaults.
5. **Lock it in** with a failing test first that runs the real library against a local server and asserts the wire facts (header present, parameters present, secret absent). Mocks and fakes cannot see the wire: keep one such test per integration.

The script's options, the pitfalls and the report format are in `references/wire-compare.md`.

## Test an integration against a fake server of the external API

An integration that talks to a vendor (Graph, a payment API, a mail provider) is tested without the vendor. Mocking the client class hides the wire; a small HTTP server of your own does not.

1. **One tiny server**, started by the test runner's config, answers each route the code calls with made-up ids and tokens. It never sees a real token or secret.
2. **It records the calls it got** (route id, method, path; never a token, secret or code) at a control route, and has a reset route, so a test can say "the API asked for the sync once".
3. **The app is pointed at it by an environment variable** (the base URL) in the runner's config. A dev-only rule may let the app download files from that same origin; production keeps its https-only rule.
4. **Inbound webhooks are posted to the real API**, signed with the made-up secret the test saved, over the exact bytes sent. The test then needs no mock inside the app.
5. **Data from a run is cleaned or made unique.** A disconnect or revoke that keeps the row means the next run starts with leftovers: give names a per-run tag and clean in `beforeEach`.
6. **Workers on a timer** (a media download every 15 s) make a test slow: give that one test a long timeout, or call the worker's run method in an integration test and keep the browser test short.

## A default the user can change each time

A request such as "use these by default, but let me change them when I send" (Cc recipients, a template, a delivery option) has one shape. Use it instead of a second field for "extra" values or a flag that turns the default off.

1. **The stored value is the default.** It lives on the record it belongs to (a recurring invoice's Cc list, a customer's preferred template).
2. **The action's input field is optional.** Left out, the action uses the stored default. Given, the action uses exactly what was given, and an empty list or value means none. Never merge the given value with the default: then the user cannot remove a default for one action.
3. **The form prefills the field with the stored default**, editable, and always sends what it holds. The user edits what is already there; a hint under the field says where it came from.
4. **The action never changes the stored default.** Changing the default is an edit of the record it lives on.
5. **Automated callers (a scheduler, an API client, an MCP tool) leave the field out** and so get the default. Say this in the API and tool descriptions.
6. **Tests cover all three cases**: left out (the default), given (exactly that), given empty (none), and that the stored default is unchanged afterwards.

## Keep copied contact emails in step with the contact

A list that stores contacts' email addresses as text (a Cc list, a notification list, recipients copied onto a document) goes stale when a contact is deleted or their address changes. Mail then keeps going to someone who left, or stops going to someone whose address was corrected.

- **Prefer storing the contact's id** and reading the address when it is used. Store the address text only when the record must keep what was true at the time (a sent document, an audit record).
- **When the address text is stored, follow the contact in the same transaction** as the delete or the update: a deleted contact's address leaves every list that copied it, a changed address replaces the old one. Leave records that are history alone (a paid invoice, a sent mail's log).
- **Skip the change while another contact of the same owner still has that address.**
- **When a list may only hold the owner's contacts, check it on every write** and at the moment of use (drop addresses that are no longer contacts), and say in the error which addresses are not contacts.
- **Test the delete, the address change and the shared-address case.**

## Explain behaviour with concrete cases

When the user asks how something behaves ("who gets the email?", "does this always happen?"), answer with the cases they will meet, not with the rule as the code states it.

- **Name each situation and its result in the user's words**: "an invoice made by a recurring invoice: the ticked PICs get a copy; an invoice you made yourself: nobody, unless you type an address".
- **Use the labels the user sees** (button and field names), not field names, flags or function names.
- **Open with a yes or no** when the question is one, then the cases.
- **A follow-up "what do you mean?" is a sign the first answer was abstract.** Answer it with one more concrete case, not a longer rule.

## Before a merge switches a capability on

A merge to the default branch can be a release. When it makes something live that touches other people's data or a policy (a tool that lets an AI read private chats, a new data flow, a permission), list what must be settled first (privacy text, a Meta or vendor review, a video, a guide) in the report and in the PR description, and ask before enabling auto-merge. Auto-merge is refused on a pull request that is already clean: the project's rule then decides (usually a direct squash merge), and that is a release too.

## Measure before you optimize

Before you change anything to make a build, a test suite or a page faster, measure it, and measure the result the same way.

- **Baseline from the real thing.** For CI, read the reporter logs of about ten recent green runs and put the time next to what drives it (test count, file count). A trend ("time grows with the test count") tells you what to attack.
- **Look between the queries too.** When you profile a request, log the time between consecutive database queries, with a short backtrace, not only the slow queries. Work in your own code (hashing, rendering, a large loop) sits in those gaps and never shows in a query log; one gap can outweigh every query of the request.
- **Check the proxy.** Before you trust local runs to compare options, run the baseline locally once and see it is close to CI. If it isn't, measure in CI.
- **Same method after.** Same machine, same fresh state, same command. Report before and after side by side, with the numbers.
- **Confirm where it counts.** The first CI run of the pull request is the final number; say so if it differs from the local one.

## Trace the value before you change a setting

Before you propose changing a configuration value (an env var, a platform setting, a feature flag) as the fix for a wrong value the app produces, read the code that builds that value and confirm the setting feeds it.

- **Follow it to the source.** Find the function that produces the wrong value and every input it reads (the request, the database, a config key with a default). A setting with the right name may not be read on that path at all.
- **Say what the change will show.** Name the response or output that must change after the fix, and check it after the deploy.
- **Why:** a production setting change costs a redeploy and the user's approval. When the value does not come from it, both are spent and the bug stays.

## A "remember me" login that lasts until logout

Browsers keep a cookie for 400 days at most (Chrome caps a longer `Expires` or `Max-Age`), so a login with "no expiry" is a rolling one.

- **Server:** the session row records that it is remembered. A remembered session has no idle limit and housekeeping skips it. Logout ends only that browser's session; deactivating the user or changing their password ends all of them, because every request still checks the session and the user on the server.
- **Cookie:** with the box ticked, `Max-Age` is 400 days, and the server sends the cookie again as the session is used (at most about once a minute, and never on a response that already sets or clears it). It then lasts as long as the user opens the app within 400 days. With the box unticked, the cookie has no `Max-Age`, so it ends with the browser, as before.
- **The box:** unticked by default; the login request takes it as an optional field that defaults to false.
- **Tests:** the cookie with and without the box, the idle limit skipped, the session surviving a server restart, logout on one browser leaving another signed in, and deactivation and a password change ending a remembered session.

## Compare database values as numbers in tests

A test that reads a database column as text (`CONVERT(varchar, ...)`, `CAST(... AS text)`, `::text`) asserts the database's print format, not the value. That format is easy to guess wrong and is often not what the docs suggest.

- **Read the value as a number or a date** where the driver allows it, and compare it as one (`toBe(39621120)`, a parsed date).
- **When you must compare text** (for example a generic "these columns are equal" check over many column types), compare two reads made the same way with each other, and do not hard-code the text of one value.
- **If a literal is unavoidable,** take it from a real run against the same database engine, never from memory. Example: SQL Server's `CONVERT(varchar(80), <money>, 121)` gives `"39,621,120.00"` (thousands separators, 2 decimals), not `"39621120.0000"`; guessing cost a CI round.

## Format only the files you changed

Run a formatter or a linter that fixes code (`prettier --write`, `eslint --fix`, `black`, `gofmt -w`) on the files your change touched, not on the whole repository or app folder.

- **Name the files.** `prettier --write $(git diff --name-only --diff-filter=d)` formats what you changed. A script such as `format` that runs `prettier --write .` rewrites every file it reaches.
- **Check before you commit.** `git status --short` lists only files you meant to change. If others appear, restore them (`git checkout -- <file>`).
- **A repository-wide format is its own change.** Do it only when the user asks, in a separate commit, never mixed into a feature or fix.
- **Why:** the reformatted files bury the real change in the diff, conflict with other open pull requests and make the history blame the wrong change. Example: one run of the formatter over an app folder rewrote 7 files that the change never touched.

## Log why an upload is refused

When an upload route refuses a file (not an image, an unreadable document, an empty part), log one line with the reason, so a refusal in production can be explained without the file.

- **What the bytes are:** the format the first bytes show (`jpeg`, `png`, `heif:heic`, `pdf`, `unknown:<first 4 bytes in hex>`), not the name or type the client claims.
- **What the client sent:** the size, the content type and the file extension, each cut short and reduced to printable characters, since the client writes them.
- **Why:** the decoder's or parser's own error message.
- **Never** the file's content or its full name, which can hold personal data.
- **Why it matters:** the user sees one message ("must be an image") for every cause. Without the log, a refused real photo can't be traced to its cause (a truncated file, an unusual variant, an empty part), and the fix has to guard against every cause at once. Example: an Android photo was refused as "not an image" and the logs showed nothing, so the real cause stayed unconfirmed.

## Adding a guideline

Keep each guideline here short and general: a rule an agent can apply to any project, with no brand, client or product detail. Put team-specific rules in an extension, and rules about one tool in that tool's skill. When this skill changes, increment its `version`.
