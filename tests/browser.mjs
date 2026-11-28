import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { source: axeSource } = require(process.env.AXE_MODULE || 'axe-core');
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';
const screenshotDir = process.env.PORTFOLIO_SCREENSHOTS;
let browser;

before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-dev-shm-usage'],
  });

  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
});

after(() => browser?.close());

async function verify(options, run) {
  const context = await browser.newContext(options);
  const failures = [];

  try {
    const page = await context.newPage();
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (new URL(url).origin === new URL(base).origin) return route.continue();
      failures.push(`Unexpected external resource: ${url}`);
      return route.abort();
    });
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') failures.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
    });
    await run(page, context);
    assert.deepEqual(failures, [], 'Browser reported an error');
  } finally {
    await context.close();
  }
}

async function screenshot(page, name) {
  if (!screenshotDir) return;
  await page.locator('.project-shot img').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: join(screenshotDir, name), fullPage: true });
}

async function accessibility(page) {
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run();
    return result.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target }) => target),
    }));
  });
  assert.deepEqual(violations, [], 'axe accessibility violations');
}

async function assertFits(page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  assert.equal(overflow, false, 'Document overflows viewport');
}

test('desktop navigation, keyboard focus, disclosures, both themes, and accessibility', async () => {
  await verify({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' }, async (page) => {
    await page.goto(base);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
    assert.equal(await page.locator(':focus').evaluate((el) => el.getBoundingClientRect().y >= 0), true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'main');

    const nav = page.getByRole('navigation', { name: 'Portfolio' });
    for (const link of await nav.getByRole('link').all()) {
      const target = await link.getAttribute('href');
      await link.click();
      assert.equal(new URL(page.url()).hash, target);
      assert.equal(await page.locator(target).isVisible(), true);
    }

    const cards = await page.locator('.project').all();
    assert.equal(cards.length, 4);
    for (const card of cards) {
      const summary = card.locator('summary');
      const disclosure = card.locator('details');
      assert.equal(await card.getByRole('link', { name: /on GitHub/ }).count(), 1);
      await summary.focus();
      await page.keyboard.press('Enter');
      assert.equal(await disclosure.getAttribute('open'), '');
      assert.equal(await card.locator('.detail-body').isVisible(), true);
      await page.keyboard.press('Space');
      assert.equal(await disclosure.getAttribute('open'), null);
    }

    const screenshotLink = page.getByRole('link', { name: /open the SpendWise dashboard screenshot/i });
    await screenshotLink.click();
    assert.match(page.url(), /spendwise-dashboard\.webp$/);
    await page.goBack();
    await assertFits(page);
    await accessibility(page);
    await screenshot(page, 'desktop-light.png');

    const theme = page.getByRole('button', { name: 'Dark mode' });
    await theme.focus();
    await page.keyboard.press('Space');
    assert.equal(await theme.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('html').evaluate((el) => getComputedStyle(el).colorScheme), 'dark');
    await page.reload();
    assert.equal(await theme.getAttribute('aria-pressed'), 'true');
    await page.locator('.project summary').first().click();
    await accessibility(page);
    await page.locator('.project summary').first().click();
    await screenshot(page, 'desktop-dark.png');
  });
});

test('mobile and tablet layouts, system theme changes, and reduced motion', async () => {
  await verify({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  }, async (page) => {
    await page.goto(base);
    const theme = page.getByRole('button', { name: 'Dark mode' });
    assert.equal(await theme.getAttribute('aria-pressed'), 'true');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => document.querySelector('.theme-toggle').getAttribute('aria-pressed') === 'false');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForFunction(() => document.querySelector('.theme-toggle').getAttribute('aria-pressed') === 'true');
    assert.equal(await page.locator('html').evaluate((el) => getComputedStyle(el).scrollBehavior), 'auto');
    assert.equal(await theme.evaluate((el) => getComputedStyle(el).transitionDuration), '0s');
    assert.equal(await page.getByRole('navigation').isVisible(), true);
    await assertFits(page);
    await screenshot(page, 'mobile-dark.png');
    await theme.click();
    await accessibility(page);
    await screenshot(page, 'mobile-light.png');

    for (const width of [320, 768, 1024]) {
      await page.setViewportSize({ width, height: 850 });
      await assertFits(page);
    }
  });
});

test('core content works with JavaScript disabled and outbound requests blocked', async () => {
  await verify({ javaScriptEnabled: false, colorScheme: 'dark' }, async (page) => {
    await page.goto(base);
    assert.equal(await page.getByRole('button', { name: 'Dark mode' }).count(), 0);
    const canvas = () => page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
    const dark = await canvas();
    await page.emulateMedia({ colorScheme: 'light' });
    assert.notEqual(await canvas(), dark);
    await page.getByRole('link', { name: 'Explore projects' }).click();
    assert.equal(new URL(page.url()).hash, '#projects');
    const first = page.locator('.project details').first();
    await first.locator('summary').click();
    assert.equal(await first.getAttribute('open'), '');
    await page.getByRole('link', { name: 'Get in touch', exact: true }).click();
    assert.match(await page.locator('.contact-links a').first().getAttribute('href'), /^mailto:/);
  });
});

test('theme works during a visit when localStorage access throws', async () => {
  await verify({ colorScheme: 'light' }, async (page) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Storage blocked', 'SecurityError'); },
      });
    });
    await page.goto(base);
    const theme = page.getByRole('button', { name: 'Dark mode' });
    await theme.click();
    assert.equal(await theme.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  });
});
