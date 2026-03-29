# Design Document: Cypress + Cucumber + TypeScript Framework Conversion

## Overview

This design describes the conversion of an existing Playwright + Cucumber.js + TypeScript test automation framework to Cypress + Cucumber (BDD) + TypeScript. The target application remains the Magento 2 demo storefront and admin panel at `https://magento2-demo.magebit.com/`.

The conversion preserves:
- BDD approach with Gherkin feature files (Given/When/Then)
- Page Object Model architecture for UI encapsulation
- External test data in JSON fixtures
- Three test domains: storefront auth, product/cart workflow, admin panel

Key changes:
- Playwright APIs → Cypress chainable commands (no more async/await in page objects)
- `@cucumber/cucumber` standalone runner → `@badeball/cypress-cucumber-preprocessor` inside Cypress
- Custom `ConfigManager` singleton → `cypress.config.ts` env variables + `Cypress.env()`
- Playwright `Browser`/`BrowserContext`/`Page` lifecycle hooks → Cypress built-in lifecycle + Cucumber `Before`/`After` hooks
- New reusable components: `HeaderComponent` (search bar, mini-cart, account links) and `ProductCardComponent` (name, price, add-to-cart)
- Test data moves from `test-data/` to `cypress/fixtures/`
- Old Playwright assessment removed, new Cypress assessment added

The existing Playwright code under `src/`, `features/`, `test-data/`, `config/`, `cucumber.js`, and the `instructions/playwright_assesment.md` file will be removed after the Cypress framework is fully in place.

## Architecture

The framework follows a layered architecture where Gherkin feature files drive step definitions, which delegate to Page Objects and Reusable Components, which interact with the Cypress API.

```mermaid
graph TD
    A[Gherkin Feature Files<br/>cypress/e2e/**/*.feature] --> B[Step Definitions<br/>cypress/support/step_definitions/]
    B --> C[Page Objects<br/>cypress/support/pages/]
    B --> D[Reusable Components<br/>cypress/support/components/]
    C --> E[Cypress Commands API]
    D --> E
    B --> F[Test Data Provider<br/>cypress/support/test-data-provider.ts]
    G[Cucumber Hooks<br/>cypress/support/hooks.ts] --> E
    H[Custom Commands<br/>cypress/support/commands.ts] --> E
    I[cypress.config.ts] --> E
    I --> J[Cucumber Preprocessor]
    J --> A
```

### Project Directory Structure (After In-Place Conversion)

The existing directory structure is preserved. Files are modified in-place — only the Playwright API calls are replaced with Cypress commands. New files are only created where Cypress requires them.

```
project-root/
├── src/                                   # KEPT — updated in-place
│   ├── pages/                             # Page Objects (Playwright → Cypress commands)
│   │   ├── BasePage.ts                    # UPDATED: remove Page param, use cy.*
│   │   ├── storefront/
│   │   │   ├── RegistrationPage.ts        # UPDATED: Playwright → Cypress
│   │   │   ├── LoginPage.ts              # UPDATED
│   │   │   ├── DashboardPage.ts          # UPDATED
│   │   │   ├── SearchResultsPage.ts      # UPDATED
│   │   │   ├── ProductDetailPage.ts      # UPDATED
│   │   │   └── CartPage.ts              # UPDATED
│   │   └── admin/
│   │       ├── AdminLoginPage.ts         # UPDATED
│   │       ├── AdminDashboardPage.ts     # UPDATED
│   │       └── OrdersGridPage.ts         # UPDATED
│   ├── steps/                             # Step definitions (updated imports + patterns)
│   │   ├── registration.steps.ts          # UPDATED: @cucumber → @badeball, remove async
│   │   ├── login.steps.ts               # UPDATED
│   │   ├── product-search.steps.ts       # UPDATED
│   │   ├── cart.steps.ts                 # UPDATED
│   │   └── admin.steps.ts               # UPDATED
│   ├── hooks/
│   │   └── hooks.ts                       # UPDATED: Playwright lifecycle → Cypress hooks
│   ├── support/
│   │   ├── e2e.ts                         # NEW: Cypress support entry point
│   │   ├── commands.ts                    # NEW: Custom Cypress commands
│   │   ├── world.ts                       # UPDATED: remove Playwright World, simple context
│   │   ├── config-manager.ts             # UPDATED: fs-based → Cypress.env()
│   │   ├── test-data-provider.ts         # UPDATED: fs.readFileSync → cy.fixture()
│   │   └── logger.ts                     # UPDATED: remove fs file writing
│   └── types/
│       └── index.ts                       # UPDATED: remove Playwright-specific types
├── features/                              # KEPT — Gherkin is framework-agnostic
│   ├── storefront/
│   │   ├── registration.feature
│   │   ├── login.feature
│   │   └── product-search.feature
│   └── admin/
│       └── admin-login-orders.feature
├── test-data/                             # KEPT — Cypress can load from any path
│   ├── users.json
│   ├── products.json
│   └── admin-credentials.json
├── instructions/
│   ├── cypress_assessment.md              # NEW: replaces playwright_assesment.md
│   ├── design.md                          # UPDATED: Playwright → Cypress references
│   ├── requirements.md                    # UPDATED
│   └── tasks.md                           # UPDATED
├── cypress.config.ts                      # NEW: Cypress configuration
├── .cypress-cucumber-preprocessorrc.json  # NEW: Cucumber preprocessor config
├── tsconfig.json                          # UPDATED: add Cypress types
├── package.json                           # UPDATED: swap dependencies
└── .gitignore                             # UPDATED
```

### Files to Remove (Old Playwright-Only)

```
cucumber.js                               # Replaced by cypress-cucumber-preprocessor config
config/                                    # Replaced by cypress.config.ts env
.browser-data/                             # Playwright persistent context data
instructions/playwright_assesment.md       # Replaced by cypress_assessment.md
src/support/report-generator.ts            # Cypress handles reporting natively
```

### Execution Flow

```mermaid
sequenceDiagram
    participant Cypress as Cypress Runner
    participant Preprocessor as Cucumber Preprocessor
    participant Hook as Cucumber Hooks
    participant Step as Step Definitions
    participant PO as Page Objects / Components
    participant CyAPI as Cypress Commands

    Cypress->>Preprocessor: Parse .feature files
    Preprocessor->>Cypress: Compiled test specs
    loop Each Scenario
        Cypress->>Hook: Before — clear cookies, clear localStorage
        Cypress->>Step: Execute Given/When/Then steps
        Step->>PO: Call page object methods
        PO->>CyAPI: cy.get(), cy.visit(), cy.click(), etc.
        CyAPI-->>PO: Chainable results (auto-retry)
        PO-->>Step: Return chainable or void
        Step->>CyAPI: should() assertions
        Cypress->>Hook: After — cleanup
    end
    Cypress->>Cypress: Screenshots/videos saved automatically
```

## Components and Interfaces

### 1. BasePage (Base Class)

Replaces the Playwright `BasePage`. No longer abstract since Cypress doesn't pass a `Page` instance — all methods use the global `cy` object. No `async/await` needed.

```typescript
class BasePage {
  // Navigate to a URL using cy.visit()
  visit(path: string): void;

  // Get the current URL via cy.url()
  getUrl(): Cypress.Chainable<string>;

  // Get the page title via cy.title()
  getTitle(): Cypress.Chainable<string>;

  // Wait for Cloudflare challenge to resolve (if present)
  waitForCloudflare(): void;
}
```

Key difference from Playwright version: methods are synchronous (return `void` or `Cypress.Chainable`), not `async`. Cypress commands are enqueued, not awaited.

### 2. Storefront Page Objects

#### RegistrationPage
```typescript
class RegistrationPage extends BasePage {
  // Private selectors: #firstname, #lastname, #email_address, #password, etc.
  navigateToRegistration(): void;
  fillRegistrationForm(data: RegistrationData): void;
  submitRegistration(): void;
  getSuccessMessage(): Cypress.Chainable<string>;
  getErrorMessage(): Cypress.Chainable<string>;
}
```

#### LoginPage
```typescript
class LoginPage extends BasePage {
  navigateToLogin(): void;
  login(email: string, password: string): void;
  getErrorMessage(): Cypress.Chainable<string>;
}
```

#### DashboardPage
```typescript
class DashboardPage extends BasePage {
  getWelcomeMessage(): Cypress.Chainable<string>;
  isOnDashboard(): void;  // asserts URL contains /customer/account
  logout(): void;
}
```

#### SearchResultsPage
```typescript
class SearchResultsPage extends BasePage {
  searchFor(term: string): void;
  getResultCount(): Cypress.Chainable<number>;
  clickProduct(productName: string): void;
}
```

#### ProductDetailPage
```typescript
class ProductDetailPage extends BasePage {
  getProductName(): Cypress.Chainable<string>;
  getProductPrice(): Cypress.Chainable<string>;
  addToCart(): void;
  getSuccessMessage(): Cypress.Chainable<string>;
}
```

#### CartPage
```typescript
class CartPage extends BasePage {
  navigateToCart(): void;
  getCartItemNames(): Cypress.Chainable<string[]>;
  getItemQuantity(productName: string): Cypress.Chainable<number>;
  updateItemQuantity(productName: string, qty: number): void;
  submitCartUpdate(): void;
  removeItem(productName: string): void;
  getSubtotal(): Cypress.Chainable<string>;
  isCartEmpty(): void;  // asserts empty cart message visible
  getEmptyCartMessage(): Cypress.Chainable<string>;
}
```

### 3. Admin Page Objects

#### AdminLoginPage
```typescript
class AdminLoginPage extends BasePage {
  navigateToAdminLogin(): void;
  login(username: string, password: string): void;
  getErrorMessage(): Cypress.Chainable<string>;
}
```

#### AdminDashboardPage
```typescript
class AdminDashboardPage extends BasePage {
  isOnDashboard(): void;  // asserts dashboard title/URL
  dismissAllPopups(): void;
  navigateToOrders(): void;
}
```

#### OrdersGridPage
```typescript
class OrdersGridPage extends BasePage {
  isGridLoaded(): void;  // asserts grid table visible
  getColumnHeaders(): Cypress.Chainable<string[]>;
  getRowCount(): Cypress.Chainable<number>;
}
```

### 4. Reusable Components

#### HeaderComponent
Encapsulates the site header present on all storefront pages.

```typescript
class HeaderComponent {
  private readonly searchInput = '#search';
  private readonly miniCartIcon = '.action.showcart';
  private readonly miniCartContent = '.block-minicart';
  private readonly miniCartItemName = '.minicart-items .product-item-name a';
  private readonly miniCartQty = '.minicart-items .details-qty .cart-item-qty';
  private readonly accountToggle = 'button.action.switch';
  private readonly signOutLink = 'a[href*="customer/account/logout"]';

  searchFor(term: string): void;
  openMiniCart(): void;
  getMiniCartItemNames(): Cypress.Chainable<string[]>;
  getMiniCartItemQty(productName: string): Cypress.Chainable<string>;
  logout(): void;
}
```

#### ProductCardComponent
Encapsulates a product card in search results or category listings.

```typescript
class ProductCardComponent {
  private readonly productItem = '.product-item';
  private readonly productName = '.product-item-link';
  private readonly productPrice = '.price';
  private readonly addToCartButton = 'button.action.tocart';

  clickProductByName(name: string): void;
  getProductNames(): Cypress.Chainable<string[]>;
  getProductPrice(name: string): Cypress.Chainable<string>;
}
```

### 5. Test Data Provider

Replaces the Node.js `fs`-based `TestDataProvider` with Cypress fixture loading. Since `cy.fixture()` is asynchronous (chainable), the provider wraps fixture access.

```typescript
class TestDataProvider {
  static generateDynamicEmail(prefix: string = 'testuser'): string;
  static getUserData(): Cypress.Chainable<UserTestData>;
  static getProductData(): Cypress.Chainable<ProductTestData>;
  static getAdminCredentials(): Cypress.Chainable<AdminCredentials>;
}
```

`generateDynamicEmail` remains synchronous (pure string generation). Fixture loaders use `cy.fixture()` internally.

### 6. Custom Cypress Commands

Registered in `cypress/support/commands.ts`:

```typescript
// Login to storefront via UI
Cypress.Commands.add('storefrontLogin', (email: string, password: string) => { ... });

// Login to admin panel via UI
Cypress.Commands.add('adminLogin', (username: string, password: string) => { ... });

// Wait for Cloudflare challenge to resolve
Cypress.Commands.add('waitForCloudflare', () => { ... });

// Clear cart by visiting cart page and removing all items
Cypress.Commands.add('clearCart', () => { ... });
```

Type declarations in the same file or a `cypress.d.ts`:

```typescript
declare namespace Cypress {
  interface Chainable {
    storefrontLogin(email: string, password: string): Chainable<void>;
    adminLogin(username: string, password: string): Chainable<void>;
    waitForCloudflare(): Chainable<void>;
    clearCart(): Chainable<void>;
  }
}
```

### 7. Cucumber Hooks (Cypress)

```typescript
// cypress/support/hooks.ts
import { Before, After } from '@badeball/cypress-cucumber-preprocessor';

Before(() => {
  cy.clearCookies();
  cy.clearLocalStorage();
});

After(() => {
  // Cleanup: logout from storefront and admin
  // Screenshots are handled automatically by Cypress on failure
});
```

No `BeforeAll`/`AfterAll` for browser launch — Cypress manages the browser lifecycle.

### 8. Cypress Configuration

```typescript
// cypress.config.ts
import { defineConfig } from 'cypress';
import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor';
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';

export default defineConfig({
  e2e: {
    baseUrl: 'https://magento2-demo.magebit.com',
    specPattern: 'cypress/e2e/**/*.feature',
    supportFile: 'cypress/support/e2e.ts',
    defaultCommandTimeout: 30000,
    pageLoadTimeout: 60000,
    viewportWidth: 1920,
    viewportHeight: 1080,
    video: true,
    screenshotOnRunFailure: true,
    retries: { runMode: 1, openMode: 0 },
    env: {
      adminUrl: 'https://magento2-demo.magebit.com/admin',
      adminUsername: 'magebit',
      adminPassword: 'Demo123',
    },
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      on('file:preprocessor', createBundler({ plugins: [createEsbuildPlugin(config)] }));
      return config;
    },
  },
});
```

### 9. Cucumber Preprocessor Config

`.cypress-cucumber-preprocessorrc.json`:
```json
{
  "stepDefinitions": [
    "cypress/support/step_definitions/**/*.steps.ts"
  ],
  "filterSpecs": true,
  "omitFiltered": true
}
```

## Data Models

### Configuration (via cypress.config.ts env)

No separate `EnvironmentConfig` interface needed. Configuration is accessed via:
- `Cypress.config('baseUrl')` — base URL
- `Cypress.env('adminUrl')` — admin URL
- `Cypress.env('adminUsername')` — admin username
- `Cypress.env('adminPassword')` — admin password

Environment overrides via CLI: `--env adminUrl=https://other.url`

### Test Data Models (Preserved)

```typescript
interface RegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface UserTestData {
  validUser: {
    firstName: string;
    lastName: string;
    password: string;
    emailPrefix: string;
  };
  invalidUser: {
    email: string;
    password: string;
  };
}

interface ProductTestData {
  searchTerm: string;
  productName: string;
  expectedPrice: string;
}

interface AdminCredentials {
  username: string;
  password: string;
}
```

### Fixture Files (cypress/fixtures/)

Same JSON structure as existing `test-data/` files, moved to `cypress/fixtures/`:

**cypress/fixtures/users.json** — same as current `test-data/users.json`
**cypress/fixtures/products.json** — same as current `test-data/products.json`
**cypress/fixtures/admin-credentials.json** — same as current `test-data/admin-credentials.json`

### Scenario Context

Cypress doesn't have a Cucumber `World` object. Shared state between steps uses Cypress aliases or a simple module-level context object:

```typescript
// Shared context for scenario state
const scenarioContext: {
  registeredEmail?: string;
  loginPassword?: string;
  addedProductName?: string;
} = {};

// Reset in Before hook
Before(() => {
  Object.keys(scenarioContext).forEach(key => delete (scenarioContext as any)[key]);
});
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

This framework is primarily an E2E test suite against a live Magento 2 instance. Most acceptance criteria are integration scenarios (specific examples with known data) that are validated by the Cucumber scenarios themselves. However, the framework's internal utilities — `TestDataProvider.generateDynamicEmail()` and the `Logger` — have behaviors that hold universally and are well-suited to property-based testing.

**Prework Reflection:** Requirements 5.1 and 9.3 both specify dynamic email generation with uniqueness and format constraints. These are consolidated into a single property (Property 1) since they test the same function. All other testable criteria are E2E examples or structural checks, not universal properties.

### Property 1: Dynamic email uniqueness and format

*For any* string prefix and any two calls to `TestDataProvider.generateDynamicEmail(prefix)`, the returned email addresses should be distinct from each other, and each should match the pattern `<prefix>_<numeric-timestamp>@test.com`.

**Validates: Requirements 5.1, 9.3**

### Property 2: Logger output contains timestamps

*For any* log message string passed to the Logger, the formatted output should contain a valid ISO-8601 timestamp enclosed in brackets before the log level and message content.

**Validates: Requirements 14.3**

## Error Handling

### Page Object Error Handling

- Cypress automatically retries commands and assertions up to `defaultCommandTimeout`. If an element is not found within the timeout, Cypress fails the command with a descriptive error including the selector and timeout duration.
- Page Objects do not wrap Cypress commands in try/catch — errors propagate naturally and Cypress marks the test as failed.
- The `waitForCloudflare()` method uses `cy.title()` with `should('not.contain', 'Just a moment')` to wait for Cloudflare challenges to resolve, leveraging Cypress retry-ability.

### Hook Error Handling

- The `Before` hook calls `cy.clearCookies()` and `cy.clearLocalStorage()` — if these fail, the scenario is marked as failed before steps execute.
- The `After` hook performs cleanup (logout attempts). Failures in cleanup are caught and logged but do not mask the original test result.
- Screenshots on failure are handled automatically by Cypress (`screenshotOnRunFailure: true`) — no manual screenshot logic needed in hooks.

### Configuration Error Handling

- `cypress.config.ts` is validated by Cypress at startup. Missing or malformed config causes Cypress to fail with a descriptive error before any tests run.
- `Cypress.env()` returns `undefined` for missing keys — page objects and step definitions should use default values or fail explicitly when required env vars are missing.

### Test Data Error Handling

- `cy.fixture()` throws a clear error if the fixture file doesn't exist, including the file path.
- `generateDynamicEmail()` is a pure function with no failure modes (uses `Date.now()` which always succeeds).

### Cloudflare Challenge Handling

- The Magento 2 demo site uses Cloudflare protection. The `waitForCloudflare()` custom command/BasePage method retries checking the page title until it no longer contains "Just a moment", with a generous timeout (120s).
- If Cloudflare cannot be resolved within the timeout, the test fails with a clear timeout error.

## Testing Strategy

### Dual Testing Approach

This framework uses two complementary testing approaches:

1. **Property-based tests** — verify universal properties of framework utilities (`TestDataProvider.generateDynamicEmail`, `Logger`) across many generated inputs
2. **Example-based E2E tests** — the Cucumber scenarios themselves are the example-based tests, verifying specific user flows against the live Magento 2 instance

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) for TypeScript property-based testing

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with a comment referencing the design property
- Tests run via a separate test runner (e.g., Mocha or Jest) since they test pure utility functions, not Cypress commands

**Tests to implement:**

1. **Feature: cypress-cucumber-conversion, Property 1: Dynamic email uniqueness and format**
   - Generate random prefix strings via fast-check (alphanumeric, various lengths)
   - Call `generateDynamicEmail(prefix)` twice per iteration with a small delay
   - Assert both results are distinct
   - Assert each matches regex `^<prefix>_\d+@test\.com$`
   - Minimum 100 iterations

2. **Feature: cypress-cucumber-conversion, Property 2: Logger output contains timestamps**
   - Generate arbitrary strings as log messages via fast-check
   - Call Logger.info(message), capture console output
   - Assert output matches pattern `\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.*\] \[INFO\] <message>`
   - Minimum 100 iterations

### Example-Based E2E Tests (Cucumber Scenarios)

The Gherkin feature files serve as the example-based test suite. Each scenario tests a concrete user flow:

- **Registration & Login (Feature 1):** Register with dynamic email → verify success → logout → re-login → verify dashboard → invalid login error
- **Product & Cart (Feature 2):** Search → verify results → click product → verify detail → add to cart → verify mini-cart → verify cart page → update quantity → remove item → verify empty cart
- **Admin (Feature 3):** Admin login → verify dashboard → navigate to Orders → verify grid columns → invalid admin login error

### Edge Case Coverage

Edge cases are covered by dedicated Cucumber scenarios:
- Empty cart after removing all items (Req 6.8)
- Invalid admin credentials (Req 7.4)
- Invalid storefront credentials (covered in login feature)
- Duplicate email registration (covered in registration feature)

### Static Analysis Checks

The following requirements are verified via static analysis rather than runtime tests:
- Zero `cy.wait(number)` calls with hardcoded millisecond values in page objects and step definitions (Req 10.2)
- Zero hardcoded test data values in step definitions or page objects (Req 9.5)
- All selectors encapsulated as private/protected members in page objects (Req 3.3)
- Step definitions free of direct `cy.get()` selector calls (Req 3.6)

These can be enforced via ESLint rules or grep-based CI checks.

### Test Execution

```bash
# Run all tests headlessly
npm run cy:run

# Open Cypress Test Runner (interactive)
npm run cy:open

# Run specific tagged scenarios
npx cypress run --env tags="@registration"

# Run with different base URL
npx cypress run --config baseUrl=https://other-magento.example.com
```
