# Code review and change log

This document explains every change made in this round of fixes, why each one was needed, and an honest evaluation of the original code, with the lessons worth taking from it.

---

## 1. Verdict: was the code valid and usable?

**Valid: yes. Reliably usable: not yet.**

The code compiled, the structure was sensible, and most of the individual pieces worked. As a *test suite*, though, it had problems that would hurt you in a real project:

| Area | State before the fixes |
|------|------------------------|
| TypeScript | Compiled cleanly (`tsc` passed) |
| UI tests | 5 of 7 passing; 2 failing (Register User, Contact Us Form) |
| UI tests in parallel | Results depended on the order tests happened to run in |
| API tests | All "passed", because they didn't check anything |
| CI, UI job | Would run, but inherited the ordering problem |
| CI, API job | Would fail on every push (wrong file paths) |

The most important point: **a test suite is only useful if you can trust its result.** A suite that sometimes fails for no real reason, or always passes no matter what the app does, is worse than no suite. People stop believing it. Most fixes below are about trust, not about style.

That said, the foundation was good, and better than a lot of beginner projects. See section 2.

---

## 2. What you did well

Keep doing these things. They are correct, and some of them are things beginners often get wrong.

- **Page Object Model.** You separated "how to find things on the page" (page objects) from "what the test does" (specs). This is the most important structural decision, and you got it right.
- **Getters for locators** (`get loginButton(): Locator { ... }`). Locators are created lazily, each time they're used, so they never go stale. Good choice.
- **Composition with `NavBar`.** Making the navigation bar its own class and reusing it in every page object avoids duplication. That's good design.
- **Good selectors.** You used `data-qa` attributes and `getByRole`, `getByPlaceholder` and `getByLabel` instead of brittle CSS paths like `div > div:nth-child(3) > a`. That's exactly what Playwright recommends.
- **`addLocatorHandler` for the consent popup.** That's an advanced Playwright feature and the right tool for a popup that can appear at any time. Many people use `if (await x.isVisible())` instead, which is flaky.
- **Scoping form fields** (`form[action="/login"]` vs `form[action="/signup"]`), because both forms have an "Email Address" field. You noticed the ambiguity and handled it.
- **Blocking ad domains.** You spotted that ads made the site unstable and dealt with it.
- **Confirm-dialog handling** with `page.once('dialog', ...)` registered *before* the click. The order matters, and you had it right.
- **CI with two jobs and report artifacts.** The overall pipeline design was right; only the paths were wrong.
- **Assertions inside page-object flows** (for example, `logoutUser()` checks that "Signup / Login" is visible afterwards). This builds checks into the steps.

---

## 3. What went wrong, and the lesson behind each one

Ordered from most to least important.

### 3.1 Tests depended on each other (the biggest problem)

**What it was:** every test used the same hard-coded account (`qa_automation_user@example.com`). Test 1 created it, tests 2 to 6 needed it to exist, and "Delete User" removed it. Meanwhile `playwright.config.ts` had `fullyParallel: true`, so Playwright ran the tests at the same time and in any order.

**What happened:** if "Delete User" ran before "Login", Login failed. If the account was left over from an earlier run, "Register User" failed because the email was already taken. That's exactly why Register User was failing. CI retries made it worse: a retried Register can never pass, because the first attempt already created the account.

**The lesson:** *every test must be able to run on its own, in any order, any number of times.* A test should create what it needs and clean up after itself. If you can't run a single test file by itself and see it pass, the tests aren't independent.

**How it's done now:**
- `createUser()` makes a user with a unique email (timestamp + process id + counter).
- A test that needs an existing account asks for the `registeredUser` fixture. The fixture creates the account **through the API** before the test and deletes it after.
- Setting up through the API is much faster and more reliable than clicking through the sign-up form. It's a standard technique: use the UI only for the thing you are actually testing.

### 3.2 Tests that couldn't fail

A test is only useful if it **fails when the app is broken**.

- **Postman collection:** none of the 14 requests had a test script, so Newman reported success for every one of them no matter what came back. On top of that, this API always returns HTTP 200, even for errors. The real result is in the JSON body as `responseCode`. So even a simple "status is 200" check would have passed for errors.
- **"Login with correct email and password"** logged in and then stopped. It never checked that the login worked. If login were broken, the test would still pass.
- **"Logout User"** never checked that you were logged in *before* logging out.

**The lesson:** after writing a test, ask yourself: *"If the feature were broken, would this test go red?"* A good habit is to break the app on purpose (or change the expected value) once and confirm the test fails. A test that has never been seen failing hasn't been proven to work.

### 3.3 CI that had never actually run

The API job ran `newman run postman/collection.json`, but the file is at `tests/postman/collection.json`. The job would have failed on the very first push. It also installed Newman globally even though it's already in your `devDependencies`, so the version in CI could differ from the one on your machine.

**The lesson:** after you change a CI file, push it and **check the Actions tab** to see it pass. CI config is code too, and untested code is usually broken. Running the exact same command locally and in CI (`npm run test:api`) means "it works on my machine" also means "it works in CI".

### 3.4 Losing type safety with `as any`

```ts
// before
async navigateTo(name: string) {
    const targetLink: Locator = (this as any)[name];
    await targetLink.click();
}
```

`as any` tells TypeScript to stop checking. A typo like `navigateTo('Logut')` compiled fine and then crashed at runtime with an unclear error (`Cannot read properties of undefined`).

```ts
// after
export type NavLink = 'home' | 'products' | 'signupLogin' | /* ... */;

async navigateTo(name: NavLink) {
    await this[name].click();
}
```

Now the editor autocompletes the names and refuses typos.

**The lesson:** treat `as any` as a warning sign. When you reach for it, there is usually a type you can write instead. TypeScript's whole value is catching mistakes before you run the code.

### 3.5 Guessing locators instead of checking them

Three examples:

- `getByRole('link', { name: /^Logged in as/ })` could never match, for two reasons. "Logged in as" on this site is **plain text in a list item, not a link**. And the `^` anchor fails because the site's icon font puts an invisible glyph at the start of every menu label.
- `getByRole('link', { name: 'Cart' })` matches *any* link containing "Cart", including "View Cart" in the add-to-cart popup. That causes a strict-mode error when both are on screen. Fixed by scoping all menu locators to the menu (`.shop-menu`).
- The original `exact: true` suggestion failed for the same glyph reason. That one was my mistake during the fixes, and it shows why checking matters.

**The lesson:** don't write locators from memory; look at what Playwright actually sees. Useful tools:
- `npx playwright codegen https://automationexercise.com` generates locators as you click.
- The `error-context.md` file in `test-results/` contains an accessibility snapshot of the page at the moment of failure. It shows the exact names Playwright sees (that's how the glyph was found).
- In UI mode (`npx playwright test --ui`), the "Pick locator" button.

### 3.6 Race condition: acting before the page was ready

The Contact Us form failed because the site attaches its submit handler using a `<script>` at the *bottom* of the page. The test clicked Submit as soon as the form was visible, before that script had run, so the success message never appeared.

Fix: `await this.page.waitForLoadState('load')` before filling the form, with a comment explaining why.

**The lesson:** "visible" doesn't always mean "ready". When a test fails only sometimes, or works in a hand-written script but not in the test, suspect timing. Find out *what* you're waiting for and wait for exactly that. Never fix timing with `waitForTimeout(3000)`: it's slow when the page is fast, and still fails when the page is slow.

### 3.7 Copy-paste mistakes

- Test 2 was titled "Login User with **incorrect** email and password", copied from test 3.
- Test 5 was titled "Register User", the same as test 1. In the HTML report you couldn't tell them apart.
- Postman: the "Update User Account" values all had a leading space and trailing comma (`" Janusz,"`, `" Dr,"`), probably pasted from a list. The "Verify Login without email" request actually sent the email and left out the password.

**The lesson:** copy-paste is fine, but review the result before committing. `git diff` before every commit is a cheap habit that catches most of these.

### 3.8 Hard-coded test data

`user-data.ts` held fixed constants. That caused 3.1, and it also meant page-object methods couldn't be reused with different data. Even the file's own comment said "Generate a unique identifier based on the current timestamp", but that code was never written.

**The lesson:** pass data *into* page-object methods (`loginUser(email, password)`, `signUpUser(user)`) instead of reading globals inside them. The method becomes reusable, and the test shows clearly what data it uses.

### 3.9 Inconsistency and leftovers

Small things, but they add up and reviewers notice them:

- **Mixed naming styles:** `Home`, `TitleMan`, `VerifyAccountCreated` (PascalCase) next to `continueButton`, `loginUser` (camelCase). The TypeScript convention is camelCase for properties and methods, and PascalCase for classes and types.
- **Misleading names:** `TitleMiss` for the "Mrs." radio button.
- **Unused code:**
  - `goto()` methods that were never called, and that hard-coded the URL even though `baseURL` is set in the config
  - unused imports (`expect`, `SignUpPage`)
  - unused variables (`signUpPage`, `loginPage`)
- **Mixed import styles:** `'./NavBar.js'` in some files, `'./NavBar'` in others.
- **Dependencies:**
  - `playwright` was listed next to `@playwright/test`. It's redundant, because `@playwright/test` already includes it.
  - `typescript` was under `dependencies` instead of `devDependencies`.
- **Generated reports:** `reports/` wasn't in `.gitignore`, so generated reports could have been committed.

**The lesson:** pick conventions and apply them everywhere. A linter (ESLint with `@typescript-eslint`) would have flagged most of this automatically. That's a good next step for the project.

---

## 4. Full change log

### New files

| File | Purpose |
|------|---------|
| `src/fixtures.ts` | Custom Playwright `test` with fixtures. Blocks ad domains and handles consent for every test. Provides ready-made page objects (`homePage`, `loginPage`, ...). Provides `newUser` (fresh data, deleted after the test) and `registeredUser` (created through the API before the test, deleted after). |
| `src/api.ts` | `createAccountViaApi()` and `deleteAccountViaApi()` for fast test setup and cleanup. |
| `REVIEW.md` | This document. |

### Page objects (`src/pages/`)

| File | Changes |
|------|---------|
| `NavBar.ts` | `navigateTo()` takes a typed `NavLink` instead of `string` + `as any`. Menu locators scoped to `.shop-menu`. Fixed the "Logged in as" locator (it's a list item, not a link). Added `verifyLoggedInAs(name)`. `verifyHomePageVisible()` also checks the URL. camelCase names; the `DeleteAccount` link is now `deleteAccountLink` so it doesn't clash with the `deleteAccount()` method. |
| `HomePage.ts` | Added `goto()` using the configured `baseURL`. Removed the unused import and the `.js` extension. |
| `LoginPage.ts` | Methods take the user or credentials as parameters. `signUpExistingUser()` reuses `signUpUser()` instead of duplicating it. Removed the unused `goto()`. |
| `SignUpPage.ts` | camelCase names (`titleMrs` instead of `TitleMiss`). `enterAccountInformation(user)` takes the user and picks Mr/Mrs from the data. Uses `.check()` for radio buttons. Fixed indentation. Removed the unused `goto()`. |
| `ContactUsPage.ts` | Waits for the page to load before submitting (fixes the failing test). Takes the user as a parameter. Comments explain the dialog and the wait. |

### Test data

| File | Changes |
|------|---------|
| `src/user-data.ts` | Replaced the fixed constants with a `User` type and a `createUser()` function that generates a unique email every time. |

### Specs (`tests/`)

All specs now import `test` from `src/fixtures.ts` and receive page objects and users as fixtures, so there is no setup code to repeat.

| Test | Changes |
|------|---------|
| 1. Register User | Uses a fresh unique user; checks "Logged in as" at the end; the account is deleted afterwards through the API. |
| 2. Login (correct) | Fixed the copy-pasted title; uses its own registered user; **now checks that login worked**. |
| 3. Login (incorrect) | Uses an address that is clearly not a real account. |
| 4. Logout | Uses its own registered user; checks it's logged in before logging out. |
| 5. Register with existing email | Fixed the duplicate title; uses its own registered user. |
| 6. Contact Us Form | No longer logs in (the test case doesn't need it); ad blocking moved to the shared fixture. |
| Delete User | Uses its own registered user; checks the user is back on the home page afterwards. |

### API tests (`tests/postman/collection.json`)

- **Assertions added to all 14 requests:** HTTP status, `responseCode` in the body, and the message or data where relevant. That's 42 checks in total.
- **Request fixes:**
  - Removed the newline at the end of three `verifyLogin` URLs.
  - Removed the stray `?=` from Search Product.
  - "Search without parameter" now actually sends no parameter.
  - "Verify Login without email" now actually leaves out the email.
  - Removed the leading spaces and trailing commas from the Update values.
- **Account flow reordered:** create, verify login, get details, update, delete. It previously deleted the account *before* updating and reading it.
- **Unique account per run:** the account email is generated on every run (`api_user_<timestamp>@example.com`), so reruns never collide.

### Config and CI

| File | Changes |
|------|---------|
| `.github/workflows/playwright.yml` | The API job runs `npm run test:api` (correct paths, same Newman version as locally) and uploads `reports/`. |
| `package.json` / `package-lock.json` | Removed the redundant `playwright` dependency; moved `typescript` to `devDependencies`; added a `test:ui` script. |
| `.gitignore` | Added `/reports/`. |
| `README.md` | Updated the project structure, run commands, and an explanation of test isolation (replaces the `--workers=1` note). |

### Results after the fixes

- UI: **7 of 7 passing**, run in parallel twice in a row (14 of 14).
- API: **42 of 42 assertions passing.**
- `tsc --noEmit`: no errors.

---

## 5. Suggested next steps

In rough order of value for a portfolio project:

1. **Add ESLint** (`@typescript-eslint`, plus `eslint-plugin-playwright`). It catches unused code, inconsistent naming and common Playwright mistakes (such as a missing `await`) automatically.
2. **Push and watch CI go green** in the Actions tab. That confirms the pipeline works end to end.
3. **Break something on purpose** (for example, change an expected message) and confirm the right test fails with a clear error.
4. ~~**Cover more test cases**~~ Done: see section 6.
5. **Consider Playwright API tests** (`request` fixture) alongside or instead of Postman. That keeps all tests in one language, one runner and one report, and you already have `src/api.ts` as a start.
6. **Rename spec files consistently** (`4.Logout User.spec.ts` is missing a space; `Delete User.spec.ts` has no number). Kebab-case without spaces (`04-logout-user.spec.ts`) is easier to use on the command line.

---

## 6. Round 2: test cases 7–26

All remaining test cases from the site's list were added (20 new specs, 27 tests in total).

### New files

| File | Purpose |
|------|---------|
| `src/shop-data.ts` | Product data (id, name, price, category, brand), a test payment card, `formatPrice()`. |
| `src/pages/ProductsPage.ts` | Product grid: "All Products", search, category/brand pages, add to cart. |
| `src/pages/ProductDetailsPage.ts` | Product details, quantity, review form. |
| `src/pages/CartPage.ts` | Cart rows (price, quantity, total), remove, proceed to checkout. |
| `src/pages/CheckoutPage.ts` | Delivery/billing address checks, order review, comment, place order. |
| `src/pages/PaymentPage.ts` | Card form, order confirmation, invoice download. |
| `src/pages/Footer.ts`, `Sidebar.ts` | Shared page parts, reused the same way as `NavBar`. |
| `src/pages/page-ready.ts` | `waitForPageScripts()`, explained below. |
| `tests/7. … – 26. ….spec.ts` | One spec per test case. |

`HomePage` gained the slider heading, scroll-up arrow and recommended items. `fixtures.ts` provides the new page objects.

### Decisions

- **"Your order has been placed successfully!" is not asserted.** The site shows that alert for a split second before redirecting. Checking it would make the tests fail at random, so tests 14–16 and 24 check the "Order Placed!" confirmation page instead. This is documented in `PaymentPage.verifyOrderPlaced()`.
- **The invoice test reads the downloaded file.** It checks that the invoice contains the buyer's name and the amount, not only that a download happened.
- **Test 22 (recommended items) reads the product id before clicking.** The carousel rotates on its own, so "click the first visible item" could click a different product than the one whose name was read.
- **Fewer workers, one local retry.** The site sometimes answers "This website is under heavy load (queue full)". Retrying is safe only because the tests are independent (section 3.1). A test that passes on retry shows as "flaky" in the report.

### Lesson: the same bug, in many places

The Contact Us race condition (section 3.6) turned out to affect every button the site wires up with JavaScript: Add to cart, Search, Proceed To Checkout, Subscribe, and the review form. Clicking before the page finishes loading does nothing, and the test fails later with a confusing error. Five of the new tests failed this way on their first run.

Instead of patching each test, the fix lives in one place, `waitForPageScripts()`, and the page objects call it before those buttons. When you find a bug, ask: *"where else could this happen?"* Fixing the pattern once is better than fixing the symptom many times.