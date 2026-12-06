import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fixtureStyles, lensFixture } from './optics-fixture.js';

const require = createRequire(import.meta.url);
const { PNG } = require('playwright-core/lib/utilsBundle');
const directory = '.verification/liquid-glass/pixel-proof';

function stripePosition(image, xMin, xMax, y) {
  const bright = [];
  for (let x = xMin; x <= xMax; x += 1) {
    if (image.data[(y * image.width + x) * 4] >= 145) bright.push(x);
  }
  return bright.length ? bright.reduce((sum, value) => sum + value, 0) / bright.length : null;
}

function foregroundPixels(image, x, y, width, height) {
  const crop = new PNG({ width, height });
  PNG.bitblt(image, crop, x, y, width, height, 0, 0);
  return crop.data;
}

function observeErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  return errors;
}

test('native displacement moves backdrop lines without moving the foreground', async ({ page, browserName }) => {
  const errors = observeErrors(page);
  await page.setViewportSize({ width: 800, height: 320 });
  await page.route('**/portfolio/optics-fixture', (route) => route.fulfill({
    contentType: 'text/html', body: lensFixture(),
  }));
  await page.route('**/portfolio/optics-fixture.css', (route) => route.fulfill({
    contentType: 'text/css', body: fixtureStyles,
  }));
  await page.goto('/portfolio/optics-fixture');
  await page.evaluate(async () => {
    const { initOptics } = await import('/portfolio/scripts/optics.js');
    await initOptics();
  });
  const lens = page.locator('#wide-lens');
  const small = page.locator('#small-lens');
  const optical = browserName === 'chromium';
  await expect(lens).toHaveAttribute('data-optical-mode', optical ? 'refractive' : 'frosted');
  await expect(small).toHaveAttribute('data-optical-mode', optical ? 'refractive' : 'frosted');
  await mkdir(directory, { recursive: true });

  const screenshot = async (label) => PNG.sync.read(await page.screenshot({
    path: directory + '/' + browserName + '-' + label + '.png', caret: 'initial',
  }));
  const filter = await lens.evaluate((element) => getComputedStyle(element, '::before').backdropFilter);
  expect(filter).toContain(optical ? '#optical-filter-0' : 'blur(12px)');
  // Playwright WebKit's screenshot helper injects a style that strict CSP rejects.
  if (browserName !== 'webkit') await screenshot('default');
  if (optical) {
    const setTints = (state) => page.evaluate((mode) => {
      for (const shell of document.querySelectorAll('[data-optical]')) {
        ['--lens-color', '--material-rim', '--line', '--material-shadow'].forEach((name) => {
          shell.style.setProperty(name, 'transparent');
        });
        if (mode === 'bare') shell.style.setProperty('--lens-renderer', 'none');
        if (mode === 'frosted') shell.style.setProperty('--lens-renderer', 'blur(5px)');
        if (mode === 'optical') shell.style.removeProperty('--lens-renderer');
      }
    }, state);

    await setTints('bare');
    const label = lens.locator('span');
    const labelPosition = await label.boundingBox();
    const control = await screenshot('control');
    await setTints('frosted');
    const frosted = await screenshot('frosted');
    await setTints('optical');
    const refractive = await screenshot('refractive');
    const rightBefore = stripePosition(control, 598, 619, 140);
    const rightAfter = stripePosition(refractive, 598, 619, 140);
    const leftBefore = stripePosition(control, 48, 65, 150);
    const leftAfter = stripePosition(refractive, 48, 65, 150);
    expect(rightBefore).not.toBeNull();
    expect(rightAfter).not.toBeNull();
    expect(leftBefore).not.toBeNull();
    expect(leftAfter).not.toBeNull();
    expect(rightAfter - rightBefore).toBeGreaterThanOrEqual(4);
    expect(leftBefore - leftAfter).toBeGreaterThanOrEqual(2);
    expect(stripePosition(frosted, 598, 619, 140)).toBeNull();
    expect(stripePosition(refractive, 496, 510, 140)).toEqual(stripePosition(control, 496, 510, 140));
    expect(await label.boundingBox()).toEqual(labelPosition);
    // The compositor can switch text antialiasing when a backdrop layer is active.
    // Check a sharp foreground pattern whose pixels do not depend on font rasterization.
    const { x, y, width, height } = await lens.locator('#foreground-marker').boundingBox();
    const foreground = foregroundPixels(control, x, y, width, height);
    expect(new Set(foreground.filter((_, index) => index % 4 === 0)).size).toBe(2);
    expect(foregroundPixels(refractive, x, y, width, height)).toEqual(foreground);

    await page.evaluate(() => {
      document.querySelector('#scene').style.backgroundPosition = '9px 12px';
      document.querySelector('#wide-lens').style.width = '505px';
    });
    await expect(page.locator('filter#optical-filter-0')).toHaveAttribute('width', '509');
    const moved = await screenshot('moved-and-resized');
    await setTints('bare');
    const movedControl = await screenshot('moved-control');
    const movedBefore = stripePosition(movedControl, 80, 117, 153);
    const originalCenter = stripePosition(control, 80, 117, 153);
    expect(movedBefore).not.toEqual(originalCenter);
    expect(stripePosition(moved, 80, 117, 153)).toEqual(movedBefore);
    await writeFile(directory + '/measurements.json', JSON.stringify({
      rightBefore, rightAfter, leftBefore, leftAfter, originalCenter, movedCenter: movedBefore,
      unchangedForegroundPixels: width * height, resizedFilterWidth: 509,
    }, null, 2) + '\n');
  }
  if (browserName !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(lens).toHaveAttribute('data-optical-mode', 'solid');
    await expect(small).toHaveAttribute('data-optical-mode', 'solid');
  }
  expect(errors).toEqual([]);
});

test('live portfolio lenses, solid menu, accessible preferences, and compact graphs', async ({ page, browserName }) => {
  const errors = observeErrors(page);
  const closedMode = browserName === 'chromium' ? 'refractive' : 'frosted';
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/portfolio/');
  const navigation = page.locator('.nav-shell');
  const top = page.locator('.floating-top');
  await expect(navigation).not.toHaveAttribute('data-optical-mode');
  await expect(page.locator('.optics-definitions')).toHaveCount(0);
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expect(navigation).toHaveAttribute('data-optical-mode', closedMode);
  await expect(top).toHaveAttribute('data-optical-mode', closedMode);
  await expect(navigation).toHaveCSS('filter', 'none');

  if (browserName === 'chromium') {
    await mkdir('.verification/liquid-glass/after', { recursive: true });
    await page.screenshot({ path: '.verification/liquid-glass/after/desktop-live-over-content.png', caret: 'initial' });
    await page.emulateMedia({ contrast: 'more' });
    await expect(navigation).toHaveAttribute('data-optical-mode', 'solid');
    await page.emulateMedia({ contrast: 'no-preference' });
    await expect(navigation).toHaveAttribute('data-optical-mode', 'refractive');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    await expect(navigation).toHaveAttribute('data-optical-mode', 'solid');
    await cdp.send('Emulation.setEmulatedMedia', { features: [] });
    await expect(navigation).toHaveAttribute('data-optical-mode', 'refractive');
  }

  await page.setViewportSize({ width: 768, height: 980 });
  await page.getByRole('link', { name: 'Manan Prajapati' }).click();
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(navigation).toHaveAttribute('data-optical-mode', 'solid');
  await mkdir('.verification/liquid-glass/after', { recursive: true });
  if (browserName === 'chromium') {
    await page.getByLabel('Color theme').selectOption('dark');
    await page.screenshot({ path: '.verification/liquid-glass/after/tablet-menu-dark.png', caret: 'initial' });
    await page.getByLabel('Color theme').selectOption('light');
    await page.screenshot({ path: '.verification/liquid-glass/after/tablet-menu-light.png', caret: 'initial' });
  }
  await page.keyboard.press('Escape');
  await expect(navigation).toHaveAttribute('data-optical-mode', closedMode);
  await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();

  await page.setViewportSize({ width: 320, height: 820 });
  await page.locator('#architecture').scrollIntoViewIfNeeded();
  await page.locator('#architecture').getByLabel('Project').selectOption('spendwise');
  const panel = page.locator('#architecture');
  await expect(panel.locator('.diagram-compact')).toBeVisible();
  const clipping = await panel.locator('.graph-chip').evaluateAll((chips) => (
    chips.some((chip) => chip.scrollHeight > chip.clientHeight + 1 || chip.scrollWidth > chip.clientWidth + 1)
  ));
  expect(clipping).toBe(false);
  expect(errors).toEqual([]);
});

test('a blocked lens map leaves usable frosted controls', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Other verified engines do not fetch optical maps');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/assets/optics/top-left.png', (route) => route.abort());
  await page.goto('/portfolio/');
  const navigation = page.locator('.nav-shell');
  const failedMap = page.waitForEvent('requestfailed', (request) => request.url().endsWith('/assets/optics/top-left.png'));
  await navigation.hover();
  await failedMap;
  await expect(navigation).toHaveAttribute('data-optical-mode', 'frosted');
  await expect(page.locator('.optics-definitions')).toHaveCount(0);
  await page.getByLabel('Color theme').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('navigation').getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/#projects$/);
  expect(errors).toEqual([]);
});
