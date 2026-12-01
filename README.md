# Automation Exercise – Test Automation Portfolio

A learning project for my QA Automation Engineer portfolio. It contains UI end-to-end tests and API tests for the practice site [automationexercise.com](https://automationexercise.com).

- **UI tests:** [Playwright](https://playwright.dev) + TypeScript, built with the Page Object Model
- **API tests:** Postman collection, run from the command line with [Newman](https://github.com/postmanlabs/newman)
- **CI:** GitHub Actions runs both suites on every push and pull request to `master`/`main`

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
│   │   ├── HomePage.ts                # Home page + cookie consent handling
│   │   ├── NavBar.ts                  # Top navigation, logout, delete account
│   │   ├── LoginPage.ts               # Login and "New User Signup" forms
│   │   ├── SignUpPage.ts              # Account information form
│   │   └── ContactUsPage.ts           # Contact Us form (with file upload)
│   ├── fixtures.ts                    # Playwright fixtures: page objects, ad blocking, test users
│   ├── api.ts                         # API helpers to create/delete test accounts
│   └── user-data.ts                   # createUser() – unique test user data
├── tests/
│   ├── *.spec.ts                      # Playwright UI tests
│   └── postman/
│       ├── collection.json            # Postman API test collection
│       └── environment.json           # baseUrl = https://automationexercise.com/api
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
| – | Delete User | `tests/Delete User.spec.ts` |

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

The workflow [.github/workflows/playwright.yml](.github/workflows/playwright.yml) runs two jobs:

1. **playwright-tests** installs the browsers, runs the Playwright suite and uploads `playwright-report/` as an artifact.
2. **api-tests** runs `npm run test:api` and uploads `reports/` (the HTML report) as an artifact.

Reports are kept for 30 days and can be downloaded from the Actions run page.
