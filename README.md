<div align="center">
  <img src="./docs/hero-banner.svg" alt="qa-playwright-suite: Playwright E2E and API Suite" width="100%" />

  <br /><br />

  <p>
    <a href="https://github.com/eusealshy/qa-playwright-suite/actions/workflows/ci.yml"><img src="https://github.com/eusealshy/qa-playwright-suite/actions/workflows/ci.yml/badge.svg" alt="Playwright QA Suite CI" /></a>
    <img src="https://img.shields.io/badge/Playwright-1.52-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
    <img src="https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Pattern-Page_Object_Model-0F172A?style=for-the-badge" alt="Page Object Model" />
    <img src="https://img.shields.io/badge/Tests-18_E2E_+_API-059669?style=for-the-badge" alt="18 Tests" />
  </p>

  <p>
    <strong>Automated end-to-end and REST API regression suite covering login, route guards, catalog sorting, cart state, and checkout.</strong><br />
    <em>Runs against public environments (SauceDemo and JSONPlaceholder) with zero <code>waitForTimeout</code> calls and HTML trace artifacts on GitHub Actions.</em>
  </p>
</div>

---

## Table of contents

- [1. Problem](#1-problem)
- [2. Run locally in 3 commands](#2-run-locally-in-3-commands)
- [3. Architecture and test flow](#3-architecture-and-test-flow)
- [4. Technical choices and trade-offs](#4-technical-choices-and-trade-offs)
- [5. Test coverage (18 scenarios)](#5-test-coverage-18-scenarios)
- [6. Troubleshooting and current limits](#6-troubleshooting-and-current-limits)

---

## 1. Problem

Checking login, blocked accounts, price sorting, cart updates, checkout, and API responses by hand on every pull request slows down releases and lets regressions reach production. This suite automates those 18 flows and runs on every push and pull request in GitHub Actions.

---

## 2. Run locally in 3 commands

The tests run against live public demo environments, so no local backend is required:

- Web E2E target: [saucedemo.com](https://www.saucedemo.com)
- REST API target: [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com)

```bash
npm install
npx playwright install chromium
npm test
```

| Command | Purpose |
| :--- | :--- |
| `npm run typecheck` | Runs strict TypeScript checks (`tsc --noEmit`) without emitting files |
| `npm test` | Runs all 18 tests in headless Chromium and generates `playwright-report/` |
| `npm run test:ui` | Opens Playwright UI Mode for step-by-step visual debugging |
| `npm run test:report` | Opens the HTML report with traces and failure screenshots |

---

## 3. Architecture and test flow

```mermaid
flowchart LR
    PR["Push or Pull Request"] --> CI["GitHub Actions (.github/workflows/ci.yml)"]
    CI --> TS["TypeScript Strict Check (tsc --noEmit)"]
    TS --> PW["Playwright Runner (Chromium + Request Fixture)"]
    PW --> POM["Page Objects (pages/LoginPage.ts and pages/ItemsPage.ts)"]
    POM --> WEB["SauceDemo E2E (14 scenarios)"]
    PW --> API["JSONPlaceholder REST (4 scenarios)"]
    WEB --> REP["HTML Report and Trace Artifact (14 days)"]
    API --> REP
```

---

## 4. Technical choices and trade-offs

- **Playwright and strict TypeScript.** Both `strict: true` and `noUncheckedIndexedAccess: true` are enabled. Playwright provides built-in auto-waiting (eliminating fixed sleeps) and includes the `request` fixture for REST API checks without extra dependencies.
- **Page Object Model (`pages/`).** Selectors live in `LoginPage.ts` and `ItemsPage.ts`, separate from test assertions. When a button or label changes, only one file needs an update.
- **Resilient locators.** Tests use `getByRole`, `getByPlaceholder`, and `data-test` attributes instead of fragile XPath expressions or styling classes.
- **Deliberately out of scope.** CI runs Chromium only to keep pull request feedback fast, though Firefox and WebKit can be added in `playwright.config.ts`. Cucumber/BDD was left out because engineering and QA teams read TypeScript specs directly without an extra translation layer.

---

## 5. Test coverage (18 scenarios)

| Module | File | Count | Scope |
| :--- | :--- | :---: | :--- |
| Authentication and routes | `tests/auth/login.spec.ts` | 6 | Valid login, locked account, wrong password, empty username, protected route redirect, logout |
| Catalog, cart, and checkout | `tests/items/inventory.spec.ts` | 8 | Name and price sorting, add and remove cart items, hidden empty badge, item details, full E2E checkout |
| REST API contract | `tests/api/posts.spec.ts` | 4 | HTTP status codes (`200`, `201`, `404`) and runtime payload validation via `unknown` type guards |

<details>
<summary><strong>Expand all 18 automated scenarios</strong></summary>

1. Valid credentials log in and display all 6 catalog items
2. Suspended user (`locked_out_user`) receives the lockout error banner
3. Wrong password displays the invalid credentials error
4. Empty username triggers the required field error
5. Direct navigation to `/inventory.html` without a session redirects to login
6. Logout ends the session and returns to the login screen
7. Catalog sorts product names from A to Z
8. Catalog sorts product names from Z to A
9. Catalog sorts prices from low to high
10. Catalog sorts prices from high to low
11. Adding 2 products updates the cart badge count to `2`
12. Removing the last product hides the cart badge
13. Opening a product detail page verifies title and price (`$49.99`)
14. End-to-end checkout completes and displays order confirmation
15. `GET /posts` returns HTTP 200 and a non-empty valid payload list
16. `GET /posts/1` returns a valid post object with `id === 1`
17. `GET /posts/999999` returns HTTP 404 for a missing resource
18. `POST /posts` creates a resource and returns HTTP 201 with the submitted fields

</details>

---

## 6. Troubleshooting and current limits

### Real issues prevented during build

1. **Flaky failures from fixed waits (`waitForTimeout`).** Hardcoded delays pass locally and fail on slower CI runners. Every test relies on Playwright auto-retrying assertions (`toHaveText`, `toBeVisible`, `toBeHidden`) and records a trace on first retry (`trace: 'on-first-retry'`).
2. **Unsafe API assertions using `any` or type casts.** External JSON shapes can drift silently. API tests parse responses as `unknown` and verify each field with an explicit runtime type guard (`isPostPayload`).

### Current limits

- Tests target public demo services (SauceDemo and JSONPlaceholder). If either external service goes down, CI fails due to upstream availability rather than test logic.
- The suite covers functional E2E flows and REST contracts. Visual pixel-diff testing and load testing are not included.

---

<div align="center">
  <sub>Built by <a href="https://github.com/eusealshy">Gabriel Amorim (@eusealshy)</a> · MIT License</sub>
</div>
