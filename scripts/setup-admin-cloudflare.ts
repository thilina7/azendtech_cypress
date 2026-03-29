/**
 * Setup script: Opens the site with a headless browser, auto-clicks the Cloudflare
 * "Verify you are human" checkbox, then exports the clearance cookies
 * to a JSON file that Cypress can inject before each test.
 *
 * Run: npx ts-node --project scripts/tsconfig.json scripts/setup-admin-cloudflare.ts
 */
import { chromium } from 'playwright';
import * as path from 'path';
import * as fs from 'fs';

const COOKIES_FILE = path.resolve(process.cwd(), 'test-data', 'cf-cookies.json');

async function main() {
  const userDataDir = path.resolve(process.cwd(), '.browser-data');
  const lockFile = path.join(userDataDir, 'SingletonLock');
  if (fs.existsSync(lockFile)) fs.unlinkSync(lockFile);

  console.log('Launching Chrome with persistent profile...');

  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    channel: 'chrome',
    args: [
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process',
      '--disable-features=PasswordCheck,PasswordLeakDetection,PasswordManagerOnboarding',
      '--disable-save-password-bubble',
      '--no-default-browser-check',
      '--start-maximized',
    ],
    ignoreDefaultArgs: ['--enable-automation'],
    viewport: null,
  });

  const page = await context.newPage();

  // Visit the storefront
  console.log('Navigating to storefront...');
  await page.goto('https://magento2-demo.magebit.com', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await handleCloudflare(page, 'storefront');

  // Visit the admin panel too
  console.log('Navigating to admin panel...');
  await page.goto('https://magento2-demo.magebit.com/admin', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await handleCloudflare(page, 'admin');

  // Export all cookies
  const cookies = await context.cookies();
  const cfCookies = cookies.map((c) => ({
    name: c.name,
    value: c.value,
    domain: c.domain,
    path: c.path,
    secure: c.secure,
    httpOnly: c.httpOnly,
    sameSite: c.sameSite,
    expiry: c.expires > 0 ? Math.floor(c.expires) : undefined,
  }));

  fs.writeFileSync(COOKIES_FILE, JSON.stringify(cfCookies, null, 2));
  console.log(`\n✅ Exported ${cfCookies.length} cookies to ${COOKIES_FILE}`);
  console.log('Cypress will inject these cookies before each test.');

  console.log('Closing browser in 2 seconds...');
  await page.waitForTimeout(2000);
  await context.close();
}

async function handleCloudflare(page: any, label: string): Promise<void> {
  const title = await page.title();

  if (!title.includes('Just a moment')) {
    console.log(`  ${label}: No Cloudflare challenge — already cleared.`);
    return;
  }

  console.log(`  ${label}: Cloudflare challenge detected. Clicking checkbox...`);

  try {
    // The Turnstile checkbox is inside an iframe
    const frame = page.locator('iframe[src*="challenges.cloudflare.com"]').first();
    if (await frame.isVisible({ timeout: 10000 }).catch(() => false)) {
      const box = await frame.boundingBox();
      if (box) {
        // Click near the left side where the checkbox is
        await page.mouse.click(box.x + 30, box.y + box.height / 2);
      }
    }

    console.log(`  ${label}: Waiting for challenge to resolve...`);
    await page.waitForFunction(
      `!document.title.includes('Just a moment')`,
      undefined,
      { timeout: 30000 },
    );
    console.log(`  ${label}: ✅ Cloudflare challenge passed!`);
  } catch {
    console.log(`  ${label}: ⚠️  Auto-click failed. Please click manually.`);
    await page.waitForFunction(
      `!document.title.includes('Just a moment')`,
      undefined,
      { timeout: 120000 },
    );
    console.log(`  ${label}: ✅ Challenge resolved (manual).`);
  }
}

main().catch(console.error);
