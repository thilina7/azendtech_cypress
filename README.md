# Cypress + Cucumber BDD Test Automation Framework

A BDD test automation framework built with Cypress, Cucumber (via `@badeball/cypress-cucumber-preprocessor`), and TypeScript, targeting a Magento 2 demo storefront and admin panel.

## Tech Stack

- Cypress 15 — browser automation with built-in retry-ability and automatic waiting
- Cucumber BDD — Gherkin feature files with Given/When/Then syntax
- TypeScript — strict typing across all modules
- Page Object Model — encapsulated UI interactions per page
- External Test Data — JSON fixtures for data-driven tests
- Cloudflare Bypass — headless browser task to handle Turnstile challenges

## Application Under Test

- Frontend: https://magento2-demo.magebit.com/
- Admin: https://magento2-demo.magebit.com/admin (Username: magebit / Password: Demo123)

## Project Structure

```
├── cypress.config.ts                  # Cypress config + Cucumber preprocessor + CF bypass
├── .cypress-cucumber-preprocessorrc.json
├── tsconfig.json
├── package.json
│
├── features/                          # Gherkin feature files
│   ├── storefront/
│   │   ├── registration.feature       # @registration — REG.1, REG.2
│   │   ├── login.feature              # @login — login.1, login.2
│   │   └── product-search.feature     # @product-search — search.1
│   └── admin/
│       └── admin-login-orders.feature # @admin — admin.1, admin.2
│
├── src/
│   ├── pages/                         # Page Object classes
│   │   ├── BasePage.ts                # Base class with visit(), waitForCloudflare()
│   │   ├── storefront/               # RegistrationPage, LoginPage, DashboardPage,
│   │   │                              # SearchResultsPage, ProductDetailPage, CartPage
│   │   └── admin/                     # AdminLoginPage, AdminDashboardPage, OrdersGridPage
│   ├── steps/                         # Cucumber step definitions
│   │   ├── registration.steps.ts
│   │   ├── login.steps.ts
│   │   ├── product-search.steps.ts
│   │   ├── cart.steps.ts
│   │   └── admin.steps.ts
│   ├── hooks/
│   │   └── hooks.ts                   # Cucumber Before/After hooks
│   ├── support/
│   │   ├── e2e.ts                     # Cypress support entry point
│   │   ├── commands.ts                # Custom Cypress commands + type declarations
│   │   ├── config-manager.ts          # Wraps Cypress.config/env for backward compat
│   │   ├── test-data-provider.ts      # Fixture loader + dynamic email generation
│   │   ├── logger.ts                  # Lightweight console logger with timestamps
│   │   └── world.ts                   # Scenario context (shared state between steps)
│   └── types/
│       └── index.ts                   # TypeScript interfaces
│
├── test-data/                         # JSON test data fixtures
│   ├── users.json
│   ├── products.json
│   ├── admin-credentials.json
│   └── cf-cookies.json                # Auto-generated Cloudflare cookies
│
├── scripts/
│   ├── setup-admin-cloudflare.ts      # Headless CF bypass + cookie export
│   └── setup-cloudflare.sh            # Manual Chrome CF bypass
│
├── instructions/                      # Assessment and spec documents
│   ├── cypress_assessment.md
│   ├── design.md
│   ├── requirements.md
│   └── tasks.md
│
└── .github/workflows/pipeline.yml     # GitHub Actions CI
```

## Setup

```bash
git clone <repository-url>
cd cypress_test
npm install
```

## Cloudflare Bypass

The Magento 2 demo site uses Cloudflare Turnstile protection. The framework handles this automatically via a `cy.task()` that uses a headless browser to pass the challenge and inject cookies into Cypress before each page visit.

On first run, a browser window may briefly appear to pass the Cloudflare challenge. Subsequent runs reuse cached cookies (valid for ~20 minutes).

To manually refresh Cloudflare cookies:
```bash
npm run setup:cloudflare
```

## Running Tests

```bash
# Run all tests headlessly
npm test

# Open Cypress interactive runner
npm run cy:open

# Run headed in Chrome
npx cypress run --headed --browser chrome

# Run specific tagged scenarios
npx cypress run --headed --browser chrome --env tags="@login.1"
npx cypress run --headed --browser chrome --env tags="@registration"
npx cypress run --headed --browser chrome --env tags="@product-search"
npx cypress run --headed --browser chrome --env tags="@admin"

# Run all scenarios in a feature file
npx cypress run --spec "features/storefront/login.feature"
```

## Test Scenarios

| Tag | Feature | Scenarios |
|-----|---------|-----------|
| @registration | User Registration | REG.1: Dynamic email registration, REG.2: Duplicate email error |
| @login | Login & Logout | login.1: Register → logout → re-login → dashboard, login.2: Invalid credentials |
| @product-search | Product & Cart | search.1: Search → add to cart → update qty → remove |
| @admin | Admin Panel | admin.1: Login → Orders grid validation, admin.2: Invalid credentials |

## Key Design Decisions

- Page Objects use Cypress chainable commands (synchronous, no async/await)
- Cloudflare bypass runs in Node.js via `cy.task()` — separate from the Cypress browser
- Magento KnockoutJS errors are caught and ignored via `Cypress.on('uncaught:exception')`
- Admin popup modals are dismissed via direct DOM manipulation for reliability
- Cart item removal uses `cy.request()` POST to avoid UI flakiness
- Test data is externalized in `test-data/` JSON fixtures loaded via `cy.fixture()`
