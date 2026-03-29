# Senior QA Automation Assessment – Cypress + Cucumber (Magento 2 – Balanced Version)

## Objective

Build a maintainable automation framework using:

- Cypress
- Cucumber (BDD)
- Proper Page Object Model

Focus on clean architecture and reusable design.

---

## Application Under Test

Frontend:
https://magento2-demo.magebit.com/

Admin (Light Usage):
https://magento2-demo.magebit.com/admin

Username: magebit
Password: Demo123

---

# PART 1 – FRONTEND AUTOMATION (Mandatory)

## Feature 1 – User Registration & Login

1. Register a new user (dynamic email)
2. Validate successful registration
3. Logout
4. Login with created user
5. Validate user dashboard

---

## Feature 2 – Product & Cart Workflow

1. Search for a product
2. Open product details
3. Add to cart
4. Validate mini cart
5. Update quantity
6. Remove item

---

# PART 2 – ADMIN (Light Scenario)

## Feature 3 – Admin Login & Basic Validation

1. Login to admin panel
2. Navigate to Sales → Orders
3. Validate orders grid is visible

(No need to create products or validate specific order.)

---

# Mandatory Technical Requirements

- Proper Page Object Model
- Reusable components (Header, ProductCard etc.)
- Step definitions separated from page logic
- Hooks implementation
- External test data (JSON)
- Dynamic data generation
- No hardcoded waits
- Meaningful assertions

---

# Bonus (Optional)

- Retry strategy
- Parallel execution
- CI setup (GitHub Actions)
- Logging utility
- Test tagging strategy
- Custom Cypress commands

---

# Time Limit

48 – 72 Hours

Focus on structure quality over test case count.
