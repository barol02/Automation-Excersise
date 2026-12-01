# Automation Exercise – Test Automation Portfolio

[![Tests](https://github.com/barol02/Automation-Excersise/actions/workflows/playwright.yml/badge.svg?branch=master)](https://github.com/barol02/Automation-Excersise/actions/workflows/playwright.yml)

**Latest test results:** https://barol02.github.io/Automation-Excersise/

A learning project for my QA Automation Engineer portfolio. It contains UI end-to-end tests and API tests for the practice site [automationexercise.com](https://automationexercise.com).

- **UI tests:** [Playwright](https://playwright.dev) + TypeScript, built with the Page Object Model
- **API tests:** Postman collection, run from the command line with [Newman](https://github.com/postmanlabs/newman)
- **CI:** GitHub Actions runs both suites on every push and every night, and publishes the reports to GitHub Pages

## Tech stack

| Area      | Tools                                   |
|-----------|-----------------------------------------|
| Language  | TypeScript                              |
| UI tests  | Playwright Test (Chromium)              |
| API tests | Postman, Newman, newman-reporter-htmlextra |
| CI        | GitHub Actions                          |

## Project structure

```
.
├── .github/workflows/playwright.yml   # CI pipeline (UI + API jobs)
├── src/
│   ├── pages/                         # Page Objects
│   │   ├── HomePage.ts                # Home page: consent, slider, scroll-up arrow, recommended items
│   │   ├── NavBar.ts                  # Top navigation, logout, delete account
│   │   ├── Footer.ts                  # Newsletter subscription (on every page)
│   │   ├── Sidebar.ts                 # Category and brand filters
│   │   ├── LoginPage.ts               # Login and "New User Signup" forms
│   │   ├── SignUpPage.ts              # Account information form
│   │   ├── ProductsPage.ts            # Product grid, search, add to cart
│   │   ├── ProductDetailsPage.ts      # Product details, quantity, reviews
│   │   ├── CartPage.ts                # Cart contents, remove, proceed to checkout
│   │   ├── CheckoutPage.ts            # Addresses, order review, comment
│   │   ├── PaymentPage.ts             # Card payment, order confirmation, invoice
│   │   ├── ContactUsPage.ts           # Contact Us form (with file upload)
│   │   └── page-ready.ts              # Waits for the site's JavaScript before clicking
│   ├── fixtures.ts                    # Playwright fixtures: page objects, ad blocking, test users
│   ├── api.ts                         # API helpers to create/delete test accounts
│   ├── user-data.ts                   # createUser() – unique test user data
│   └── shop-data.ts                   # Products and test payment card
├── tests/
│   ├── *.spec.ts                      # Playwright UI tests
│   └── postman/
│       ├── collection.json            # Postman API test collection
│       └── environment.json           # baseUrl = https://automationexercise.com/api
├── scripts/
│   └── report-summary.js              # CI: run summaries + GitHub Pages results page
├── test-image.jpg                     # File uploaded in the Contact Us test
└── playwright.config.ts
```

## Getting started

**Prerequisites:** Node.js (LTS) and npm.

```bash
npm install
npx playwright install chromium
```

## Running the tests

### UI tests (Playwright)

```bash
npm run test:ui                        # run all UI tests
npx playwright test --headed           # watch the browser
npx playwright test --ui               # Playwright UI mode
npx playwright show-report             # open the last HTML report
```

> **Test isolation:** every test gets its own account with a unique email. Tests that need an existing user get one created through the API before the test (`registeredUser` fixture), and every account is deleted through the API afterwards. Tests don't depend on each other, so they run in parallel and in any order.
>
> **Site load:** automationexercise.com is a shared free site and sometimes answers with a "This website is under heavy load" page. The config limits parallel workers and retries a failed test once locally (twice on CI). A test that only passes on retry shows up as "flaky" in the report. Check its error snapshot to see whether it was the overload page.

### API tests (Postman / Newman)

```bash
npm run test:api
```

The HTML report is saved to `reports/api-report.html`.

## Test coverage

The test cases come from the site's [Test Cases](https://automationexercise.com/test_cases) and [API list](https://automationexercise.com/api_list) pages.

### UI (Playwright)

| # | Test | File |
|---|------|------|
| 1 | Register User | `tests/1. Register User.spec.ts` |
| 2 | Login User with correct email and password | `tests/2. Login User with correct email and password.spec.ts` |
| 3 | Login User with incorrect email and password | `tests/3. Login User with incorrect email and password.spec.ts` |
| 4 | Logout User | `tests/4.Logout User.spec.ts` |
| 5 | Register User with existing email | `tests/5. Register User with existing email.spec.ts` |
| 6 | Contact Us Form (including file upload) | `tests/6. Contact Us Form.spec.ts` |
| 7 | Verify Test Cases Page | `tests/7. Verify Test Cases Page.spec.ts` |
| 8 | Verify All Products and product detail page | `tests/8. Verify All Products and product detail page.spec.ts` |
| 9 | Search Product | `tests/9. Search Product.spec.ts` |
| 10 | Verify Subscription in home page | `tests/10. Verify Subscription in home page.spec.ts` |
| 11 | Verify Subscription in Cart page | `tests/11. Verify Subscription in Cart page.spec.ts` |
| 12 | Add Products in Cart | `tests/12. Add Products in Cart.spec.ts` |
| 13 | Verify Product quantity in Cart | `tests/13. Verify Product quantity in Cart.spec.ts` |
| 14 | Place Order: Register while Checkout | `tests/14. Place Order Register while Checkout.spec.ts` |
| 15 | Place Order: Register before Checkout | `tests/15. Place Order Register before Checkout.spec.ts` |
| 16 | Place Order: Login before Checkout | `tests/16. Place Order Login before Checkout.spec.ts` |
| 17 | Remove Products From Cart | `tests/17. Remove Products From Cart.spec.ts` |
| 18 | View Category Products | `tests/18. View Category Products.spec.ts` |
| 19 | View & Cart Brand Products | `tests/19. View & Cart Brand Products.spec.ts` |
| 20 | Search Products and Verify Cart After Login | `tests/20. Search Products and Verify Cart After Login.spec.ts` |
| 21 | Add review on product | `tests/21. Add review on product.spec.ts` |
| 22 | Add to cart from Recommended items | `tests/22. Add to cart from Recommended items.spec.ts` |
| 23 | Verify address details in checkout page | `tests/23. Verify address details in checkout page.spec.ts` |
| 24 | Download Invoice after purchase order | `tests/24. Download Invoice after purchase order.spec.ts` |
| 25 | Verify Scroll Up using 'Arrow' button and Scroll Down functionality | `tests/25. Verify Scroll Up using Arrow button and Scroll Down functionality.spec.ts` |
| 26 | Verify Scroll Up without 'Arrow' button and Scroll Down functionality | `tests/26. Verify Scroll Up without Arrow button and Scroll Down functionality.spec.ts` |
| – | Delete User | `tests/Delete User.spec.ts` |

> **Test cases 14–16 and 24:** the site's step "Verify success message 'Your order has been placed successfully!'" refers to an alert the site shows only for a split second before redirecting. Asserting it would make the tests flaky, so they check the "Order Placed!" confirmation page instead.

### API (Postman)

Requests run in order and assert both the HTTP status and the `responseCode` in the body (the API always answers HTTP 200). The account flow creates a user with a unique email, uses it, then deletes it.

- Get all products list / POST to products list (unsupported method)
- Get all brands list / PUT to brands list (unsupported method)
- Search product, with and without the `search_product` parameter
- Create / register user account
- Verify login: valid details, missing email, DELETE (unsupported method), invalid details
- Get user account details by email
- Update user account
- Delete user account

## Continuous integration

The workflow [.github/workflows/playwright.yml](.github/workflows/playwright.yml) runs:

- **on every push**, to any branch;
- **every night at 00:00 Polish time** (`cron: '0 23 * * *'`; GitHub cron is in UTC, so in summer time it runs at 01:00). Scheduled runs use the `master` branch;
- **on demand** with the "Run workflow" button in the Actions tab.

It has three jobs:

1. **playwright-tests** runs the Playwright suite and uploads `playwright-report/` as an artifact.
2. **api-tests** runs `npm run test:api` and uploads `reports/` (HTML + JSON) as an artifact.
3. **publish-reports** (only for `master`) builds a results page and publishes it to GitHub Pages, even when tests failed.

### Where to see the results

| Where | What you see |
|-------|--------------|
| [Results page](https://barol02.github.io/Automation-Excersise/) | Latest `master` / nightly run: pass/fail per suite, failed and flaky tests, links to the full Playwright and API reports |
| Actions tab → a run → **Summary** | A results table for that run (every branch), produced by [scripts/report-summary.js](scripts/report-summary.js) |
| Badge at the top of this README | Whether the latest `master` run passed |
| Email | GitHub emails you when a run fails (scheduled runs notify whoever last edited the cron line) |

Full reports are also kept as downloadable artifacts for 30 days.
