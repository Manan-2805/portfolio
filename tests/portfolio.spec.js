import { test, expect } from '@playwright/test';
import axe from 'axe-core';
import { mkdir, readFile } from 'node:fs/promises';

const path = '/portfolio/';
const widths = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const failures = new WeakMap();

test.beforeEach(async ({ page, context, baseURL }) => {
  const errors = [];
  failures.set(page, errors);
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (new URL(url).origin === new URL(baseURL).origin) return route.continue();
    errors.push('Unexpected external request: ' + url);
    return route.abort();
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => {
    if (entry.type() === 'error') errors.push(entry.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  page.on('requestfailed', (request) => {
    const error = request.failure()?.errorText;
    if (error && !/ABORT|CANCEL/i.test(error)) errors.push(error + ': ' + request.url());
  });
});

test.afterEach(({ page }) => {
  expect(failures.get(page), 'console and network must be clean').toEqual([]);
});

async function gotoSection(page, id) {
  await page.locator('#' + id).scrollIntoViewIfNeeded();
  await expect(page.locator('#' + id + ' [data-' + (id === 'terminal' ? 'terminal' : id + '-ui') + ']')).toBeVisible();
}

async function runCommand(page, command) {
  const input = page.getByRole('textbox', { name: 'Portfolio command' });
  await input.fill(command);
  await input.press('Enter');
}

async function checkAxe(page) {
  await page.evaluate(axe.source);
  const issues = await page.evaluate(async () => (
    (await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    })).violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, failureSummary }) => [target, failureSummary]) }))
  ));
  expect(issues).toEqual([]);
}

test('desktop anchors, skip navigation, details, and back to top', async ({ page }) => {
  await page.goto(path);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  const projects = page.getByRole('navigation').getByRole('link', { name: 'Projects' });
  await projects.click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(projects).toHaveAttribute('aria-current', 'location');
  const cards = page.locator('[data-project]');
  await expect(cards).toHaveCount(4);
  for (const card of await cards.all()) {
    await expect(card.getByRole('link', { name: /on GitHub/ })).toHaveCount(1);
    const disclosure = card.locator('details');
    await disclosure.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(disclosure).toHaveJSProperty('open', true);
    await expect(disclosure.locator('p')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(disclosure).toHaveJSProperty('open', false);
  }
  await expect(page.locator('video, [data-project-media], #resume-link')).toHaveCount(0);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.locator('.floating-top').click();
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator('#main')).toBeFocused();
  await expect(page.locator('.floating-top')).toBeHidden();
});

test('mobile menu dismissal, focus, link closure and nine responsive widths', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  const nav = page.getByRole('navigation');
  const menu = page.getByRole('button', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await expect(nav).toBeHidden();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', { name: 'Projects' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(nav).toBeHidden();
  await menu.click();
  await nav.getByRole('link', { name: 'Architecture' }).click();
  await expect(page).toHaveURL(/#architecture$/);
  await expect(page.locator('#architecture')).toBeFocused();
  await expect(nav).toBeHidden();
  await gotoSection(page, 'pipeline');
  await gotoSection(page, 'terminal');
  for (const width of widths) {
    await page.setViewportSize({ width, height: 850 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    const cardSizes = await page.locator('[data-project]').evaluateAll((cards) => cards.map((card) => {
      const { width, height } = card.getBoundingClientRect();
      return [width, height];
    }));
    for (const [cardWidth, cardHeight] of cardSizes) {
      expect(Math.abs(cardWidth - cardSizes[0][0])).toBeLessThan(1);
      expect(Math.abs(cardHeight - cardSizes[0][1])).toBeLessThan(1);
    }
    const title = page.locator('h1');
    const box = await title.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
});

test('theme, storage persistence and live reduced-motion choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto(path);
  const theme = page.getByLabel('Color theme');
  const root = page.locator('html');
  await expect(theme).toHaveValue('system');
  await expect(page.locator('.hero')).toHaveAttribute('data-moving', '');
  const strip = page.getByRole('button', { name: 'Pause technology strip' });
  await expect(strip).toBeVisible();
  await strip.click();
  await expect(strip).toHaveAttribute('aria-pressed', 'true');
  await theme.selectOption('dark');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(theme).toHaveValue('dark');
  await theme.selectOption('light');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await theme.selectOption('system');
  await expect(root).not.toHaveAttribute('data-theme', /./);
  const canvas = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await canvas();
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  expect(await canvas()).not.toEqual(light);
  await expect(page.locator('.portrait-shell')).toHaveCSS('animation-name', 'none');
  await expect(strip).toBeHidden();
  await expect(root).toHaveCSS('scroll-behavior', 'auto');
});

test('theme still works when local storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.goto(path);
  const theme = page.getByLabel('Color theme');
  await expect(theme).toHaveValue('system');
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });

  test('content, navigation, system themes, diagrams in text, and project details', async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1')).toContainText('Manan');
    await expect(page.getByRole('navigation')).toBeVisible();
    await expect(page.getByText('Architecture flow outlines')).toBeVisible();
    await expect(page.locator('#architecture details')).toHaveAttribute('open', '');
    await expect(page.locator('#pipeline details')).toHaveAttribute('open', '');
    await expect(page.locator('.timeline > li')).toHaveCount(4);
    await expect(page.locator('.tech-list > li')).toHaveCount(17);
    await page.getByRole('link', { name: 'Explore projects' }).click();
    await expect(page).toHaveURL(/#projects$/);
    await page.locator('.project-details summary').first().click();
    await expect(page.locator('.project-details').first()).toHaveAttribute('open', '');
    await expect(page.getByLabel('Color theme')).toBeHidden();
  });
});

test('architecture selection, real component references and playback controls', async ({ page }) => {
  await page.goto(path);
  await gotoSection(page, 'architecture');
  const explorer = page.locator('#architecture');
  await expect(explorer.getByText('Architecture demonstration')).toBeVisible();
  await explorer.getByLabel('Project').selectOption('sheetmind');
  const node = explorer.getByRole('button', { name: /Analytical store/ });
  await node.focus();
  await page.keyboard.press('Enter');
  await expect(explorer.locator('.demo-panel h3')).toHaveText('Analytical store');
  await expect(explorer.getByRole('link', { name: 'View source' })).toHaveAttribute('href', /duckdb_service\.py$/);
  await explorer.getByRole('combobox', { name: 'Component', exact: true }).selectOption('guard');
  await expect(explorer.locator('.demo-panel h3')).toHaveText('Check and run SQL');
  await explorer.getByRole('button', { name: 'Reset' }).click();
  await explorer.getByRole('button', { name: 'Step' }).click();
  await expect(explorer.getByRole('status')).toContainText('Step 1 of 6');
  await explorer.getByRole('button', { name: 'Play' }).click();
  await expect(explorer.getByRole('status')).toContainText('Step 2 of 6');
  await explorer.getByRole('button', { name: 'Pause' }).click();
  await expect(explorer.getByRole('status')).toHaveText('Demonstration paused.');
  await explorer.getByLabel('Request flow').selectOption('1');
  await expect(explorer.locator('.demo-panel h3')).toHaveText('Desktop shell');
  for (const id of ['spendwise', 'todosphere', 'grocerygenie']) {
    await explorer.getByLabel('Project').selectOption(id);
    await expect(explorer.locator('.graph-chip')).not.toHaveCount(0);
  }
});

test('pipeline shows success, failure and fixture-backed rollback scenarios', async ({ page }) => {
  await page.goto(path);
  await gotoSection(page, 'pipeline');
  const pipeline = page.locator('#pipeline');
  await pipeline.getByRole('button', { name: /Publish candidate/ }).click();
  await expect(pipeline.locator('.demo-panel h3')).toHaveText('Publish candidate');
  await expect(pipeline.getByRole('link', { name: 'View source' })).toHaveAttribute('href', /publish-candidate\.sh$/);
  async function drive(scenario, steps, end) {
    await pipeline.getByLabel('Scenario').selectOption(scenario);
    for (let index = 0; index < steps; index += 1) await pipeline.getByRole('button', { name: 'Step' }).click();
    await expect(pipeline.getByRole('status')).toContainText(end);
    await expect(pipeline.getByRole('status')).toContainText('Demonstration complete');
  }
  await drive('0', 8, 'Main evidence gate');
  await drive('1', 2, 'Simulated failure');
  await drive('2', 8, 'Restore prior route');
  await expect(pipeline.getByRole('button', { name: /Verify candidate/ })).toHaveAttribute('data-state', 'failed');
  await pipeline.getByRole('button', { name: 'Reset' }).click();
  await expect(pipeline.getByRole('status')).toContainText('entirely in your browser');
});

test('terminal commands, keyboard completion, history, and safe literal rendering', async ({ page }) => {
  await page.goto(path);
  await gotoSection(page, 'terminal');
  const log = page.getByRole('log', { name: 'Terminal output' });
  const input = page.getByRole('textbox', { name: 'Portfolio command' });
  await page.getByRole('button', { name: 'help', exact: true }).click();
  await expect(log).toContainText('whoami');
  await runCommand(page, 'whoami');
  await expect(log).toContainText('Manan Prajapati | Backend Developer');
  await input.fill('project sheet');
  await input.press('Tab');
  await expect(input).toHaveValue('project sheetmind');
  await input.press('Tab');
  await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeFocused();
  await input.press('Enter');
  await expect(log).toContainText('DuckDB');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('project sheetmind');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('');
  for (const id of ['grocerygenie', 'spendwise', 'todosphere']) await runCommand(page, 'project ' + id);
  for (const command of ['about', 'skills', 'projects', 'experience', 'education', 'ls', 'pwd', 'date', 'history', 'resume']) {
    await runCommand(page, command);
  }
  await expect(log).toContainText('No resume is available');
  await runCommand(page, 'echo <b data-injected>literal</b>');
  await expect(log).toContainText('<b data-injected>literal</b>');
  await expect(log.locator('[data-injected]')).toHaveCount(0);
  await runCommand(page, 'constructor');
  await expect(log).toContainText('Unknown command: constructor');
  await runCommand(page, 'github');
  await expect(log.getByRole('link', { name: 'GitHub profile' })).toHaveAttribute('href', 'https://github.com/Manan-2805');
  await runCommand(page, 'contact');
  await expect(log.getByRole('link', { name: /@gmail/ })).toHaveAttribute('href', /^mailto:/);
  for (const theme of ['dark', 'light', 'system']) {
    await runCommand(page, 'theme ' + theme);
    await expect(page.getByLabel('Color theme')).toHaveValue(theme);
  }
  await runCommand(page, 'architecture');
  await expect(page).toHaveURL(/#architecture$/);
  await runCommand(page, 'pipeline');
  await expect(page).toHaveURL(/#pipeline$/);
  await runCommand(page, 'clear');
  await expect(log.locator('p')).toHaveCount(0);
});

test('contact clipboard success and recovery', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(value) {
          if (window.copyUnavailable) return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
          window.copied = value;
          return Promise.resolve();
        },
      },
    });
  });
  await page.goto(path);
  const copy = page.getByRole('button', { name: 'Copy email' });
  const status = page.locator('#contact').getByRole('status');
  await copy.click();
  await expect(status).toHaveText('Email address copied.');
  expect(await page.evaluate(() => window.copied)).toMatch(/@gmail\.com$/);
  await page.evaluate(() => { window.copyUnavailable = true; });
  await copy.click();
  await expect(status).toContainText('Clipboard access is unavailable');
});

test('inactive media can be enabled using an authentic local asset', async ({ page }) => {
  const html = await readFile('index.html', 'utf8');
  const activated = html.replace('</article>', '<section class="project-media" data-project-media aria-label="Test media"><figure><a href="assets/spendwise-dashboard.webp" data-enlarge><img src="assets/spendwise-dashboard.webp" width="960" height="804" alt="SpendWise dashboard"></a><figcaption>SpendWise dashboard</figcaption></figure></section></article>');
  await page.route('**/portfolio/', (route) => route.fulfill({ contentType: 'text/html', body: activated }));
  await page.goto(path);
  const link = page.getByRole('link', { name: 'SpendWise dashboard' });
  await link.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Enlarged project screenshot' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('img')).toHaveAttribute('alt', 'SpendWise dashboard');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(link).toBeFocused();
});

for (const layout of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
  test('@axe accessible interactive states and both themes on ' + layout.name, async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'The pinned Firefox process crashes inside axe. Functional and keyboard tests run in Firefox.');
    await page.setViewportSize(layout);
    await page.goto(path);
    await gotoSection(page, 'architecture');
    await gotoSection(page, 'pipeline');
    await gotoSection(page, 'terminal');
    await page.locator('.project-details summary').first().click();
    await checkAxe(page);
    await page.getByLabel('Color theme').selectOption('dark');
    if (layout.name === 'mobile') await page.getByRole('button', { name: 'Menu' }).click();
    await checkAxe(page);
  });
}

test('capture visual verification artifacts', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium' || process.env.PORTFOLIO_CAPTURE !== '1', 'opt-in screenshots in Chromium');
  const directory = '.verification/screenshots';
  await mkdir(directory, { recursive: true });
  for (const [label, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    for (const id of ['architecture', 'pipeline', 'terminal']) await gotoSection(page, id);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    for (const theme of ['dark', 'light']) {
      await page.getByLabel('Color theme').selectOption(theme);
      await page.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0); });
      await page.screenshot({ path: directory + '/' + label + '-' + theme + '.png', fullPage: true, animations: 'disabled' });
    }
    if (label === 'mobile') {
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.locator('.site-header').screenshot({ path: directory + '/mobile-navigation.png' });
    } else {
      await page.getByLabel('Color theme').selectOption('dark');
      await runCommand(page, 'whoami');
      await runCommand(page, 'project spendwise');
      await page.locator('#pipeline').getByRole('button', { name: 'Step' }).click();
      await page.locator('#pipeline').getByRole('button', { name: 'Step' }).click();
      await page.evaluate(() => {
        document.querySelectorAll('.site-header, .skip-link, .floating-top').forEach((element) => {
          element.style.visibility = 'hidden';
        });
      });
      for (const [name, selector] of [
        ['hero', '.hero'], ['projects', '#projects'], ['architecture', '#architecture'],
        ['pipeline', '#pipeline'], ['journey', '#journey'], ['terminal', '#terminal'],
      ]) {
        await page.locator(selector).screenshot({
          path: directory + '/' + name + '.png',
          animations: 'disabled',
        });
      }
    }
  }
});
