---
name: dev-browser-tests
description: "Use when writing, editing, reviewing, cleaning up or speeding up a Playwright browser spec (`e2e/*.spec.ts`, `test:e2e`) or its helpers (a `login()` helper, setup and cleanup), in any project, new or existing: adding a browser test for a page or a permission, a spec that is slow or will be copied for new pages, a suite that runs every test at phone, tablet and desktop width, or deciding whether a browser assert duplicates an API test."
version: 1.1.0
---

# Browser tests

How to write a Playwright spec that stays fast as the suite grows. These rules apply in every project, including one whose existing specs don't follow them: the existing specs are not the model. When a helper or the config is the reason a spec is slow, fix the helper or the config in the same change.

## Extension counterpart

Before doing anything else, check the available skills for one named `dev-browser-tests` in a plugin called `agency-<ext_name>` (for example `agency-extension:dev-browser-tests`). If one exists, load it now and follow it together with this skill; where the two differ, the counterpart wins. With several, the last one wins; the `context-management` skill gives the order. If none exists, carry on with this skill's defaults.

## The spec you write

| Concern | Do | Not |
|---|---|---|
| Widths | Desktop runs every test. Phone and tablet run only tests tagged `@layout` (`test('…', { tag: '@layout' }, …)`), through `grep: /@layout/` on those projects. | Every test at three widths. |
| What is `@layout` | An assert that differs by width: no horizontal scroll, the phone menu, tables turned into cards, touch targets. Put it in its own small test. | Tagging a flow because it opens the phone menu to navigate. |
| Sign-in | `login()` posts to the login endpoint on `page.request` (it shares the page's cookies), then opens `/`. One test (the smoke spec) signs in through the form. | Filling the login form in every test. |
| Setup | Data the whole `describe` needs is made once in `beforeAll` through one API context, and removed in `afterAll`. | Creating and deleting it in `beforeEach` / `afterEach`. |
| Second role | One test per spec for a role without a permission: sign in as that role and check the button or link is not shown. | Signing in as admin first only to sign out. |
| API rules | Status codes, stored values, validation and 403s are the API integration suite's. The spec checks what the user sees. | `expect(res.status()).toBe(403)` in a browser spec. |

If the config has no `grep: /@layout/` yet, add it to the phone and tablet projects and tag every existing width check in the same change. If `login()` fills the form, change it to sign in through the API and keep the form flow as `loginThroughForm()` for the smoke spec.

```ts
// e2e/helpers.ts
export async function login(page: Page, user: { email: string; password: string }) {
  expect((await page.request.post('/api/auth/login', { data: user })).ok()).toBe(true); // the endpoint the login form calls
  await page.goto('/');
  await expect(page).not.toHaveURL(/\/login/);
}

// e2e/products.spec.ts
test.describe('products', () => {
  let api: APIRequestContext;
  let id: number;
  test.beforeAll(async ({ playwright, baseURL }) => {
    api = await playwright.request.newContext({ baseURL });
    expect((await api.post('/api/auth/login', { data: ADMIN })).ok()).toBe(true);
    id = (await (await api.post('/api/products', { data: { name: 'E2E Mug', price: 50000 } })).json()).id;
  });
  test.afterAll(async () => {
    await api.delete(`/api/products/${id}`);
    await api.dispose();
  });

  test('admin edits a product', async ({ page }) => { await login(page, ADMIN); /* the flow, desktop only */ });
  test('list fits the screen', { tag: '@layout' }, async ({ page }) => { await login(page, ADMIN); /* no horizontal scroll */ });
  test('viewer sees no Delete', async ({ page }) => { await login(page, VIEWER); /* button hidden; no API status check */ });
});
```

## A helper that puts the page in a known state

When a change flips a default that every spec meets (every sidebar group starts collapsed, a cookie banner appears, a tour opens), do not fix it spec by spec: add **one** helper next to `login()` that puts the page in the state the specs need (`openMenu(page)` expands every group), and call it from every spec that touches the affected controls.

- Write it so it **tolerates the page changing under it**: a control may already be open, or open itself between your read and your click. Click what is still closed with a short timeout and ignore a click that finds nothing to do, in a bounded loop (about 20 tries), then **assert the end state** with a count (`expect(stillClosed).toHaveCount(0)`), so a real failure still fails.
- One spec checks the new default itself (the collapsed state, the saved preference). Every other spec only calls the helper.

A plain "click each closed toggle once" loop passed alone and failed 2 of 116 specs in the full run, because a toggle opened itself after the list was read.

## Removing a duplicate browser assert

A browser assert is a duplicate only when an API test checks the same thing. Search the API tests for the route first.

1. **Name the test that still covers it** (`file:line`) in the spec's header comment or the PR. No name, no removal: keep it.
2. **Keep what only the browser can see.** "The viewer doesn't see Delete" stays even when the API test covers the 403; the API can't tell you the UI hides it.
3. **List what is no longer checked anywhere** in the PR description, so a lost check is a decision.

| Browser assert | Decision |
|---|---|
| `DELETE /api/products/1` returns 403 for the viewer, and the API suite tests that 403 | Remove; name the API test. |
| The viewer sees no Delete button | Keep. |
| An alert's wording that no API test reads | Keep, or remove and list it in the PR as unchecked. |

## Common mistakes

- Copying the pattern of the spec next to it. An old spec that signs in through the form and runs at every width is the reason the suite is slow.
- "This project's `AGENTS.md` has no `@layout` rule." This skill is the rule; write it into the app's `AGENTS.md` when you add the `grep`.
- Fixing a flipped default in each spec (a click before every assert), or with a helper that clicks once and trusts the list it read. Use the one tolerant helper above.
- Keeping a 403 check "so nothing is lost". It is not lost when the API test checks it; name that test.

How CI runs the suite (one job per project, shards, a database per job) is in `dev-init-project` §8.
