import { test, expect, type Page } from '@playwright/test';
import { deflateRawSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { runCommand } from './commands';

const example = readFileSync(new URL('../../fixtures/projects/pik20d.json', import.meta.url));

const shared = '/#p=1.' + deflateRawSync(example).toString('base64url');
const snapshot = (page: Page) => page.evaluate(() => {
  const { docs } = (window as unknown as { gpd: { docs: { doc: unknown; past: unknown[] } } }).gpd;
  return { project: docs.doc, history: docs.past.length };
});

test('Export protects selection and history, traps focus and returns it to the opener', async ({ page }) => {
  await page.goto(shared);
  const row = page.locator('.tree button.row-main').filter({ hasText: 'ADI2' }).first();
  await row.press('Enter');
  await page.keyboard.press('ArrowRight');
  const before = await snapshot(page);
  const file = page.getByRole('button', { name: 'File', exact: true });
  for (const opener of [file, row]) {
    if (opener === file) {
      await file.click();
      await page.getByRole('menuitem', { name: /^Export/ }).click();
    } else await row.press('Control+e');
    const dialog = page.getByRole('dialog', { name: 'Export' });
    const close = dialog.getByRole('button', { name: 'Close' });
    await expect(close).toBeFocused();
    for (const key of ['Delete', 'Backspace', 'ArrowLeft', 'Control+z', 'Control+k']) await page.keyboard.press(key);
    expect(await snapshot(page)).toEqual(before);
    await expect(dialog.getByTestId('export-cut-svg')).toBeDisabled();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByTestId('export-bom-csv')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  }
});

test('part comparison is read-only and placement leaves inspection and diagram views', async ({ page }) => {
  await page.goto('/');
  const search = page.getByTestId('library-search');
  await search.fill('57mm');
  const models = page.locator('.lib-model');
  const compact = await models.allTextContents();
  expect(compact.length).toBeGreaterThan(0);
  await search.fill('57 mm');
  expect(await models.allTextContents()).toEqual(compact);
  await search.fill('AR620');
  const before = await snapshot(page);
  for (const model of ['AR6201', 'AR6203']) await page.getByRole('button', { name: 'Inspect ' + model, exact: true }).click();
  await expect(page.locator('.part-details')).toHaveCount(2);
  await expect(page.getByTestId('lib-becker.ar6203')).toContainText('Bezel only');
  expect(await snapshot(page)).toEqual(before);
  await search.fill('ASI');
  const asi = page.getByTestId('lib-generic.asi-80');
  for (const view of ['Schematic', '3D']) {
    await page.getByRole('button', { name: view, exact: true }).click();
    await expect(page.getByTestId('tool-text')).toHaveCount(0);
    await page.keyboard.press('t');
    await expect(asi).toContainText('Place on Front');
    await asi.press('Enter');
    await expect(page.locator('.view-tab.is-active')).toHaveText('Front');
    await expect(page.locator('.part.is-ghost')).toBeVisible();
    await page.keyboard.press('Escape');
  }
  expect(await snapshot(page)).toEqual(before);
});

test('AR6203 omissions are visible before download and on the cut drawing', async ({ page }) => {
  await page.goto('/');
  await runCommand(page, 'new project');
  await page.getByTestId('new-create').click();
  await page.getByTestId('library-search').fill('AR6203');
  await page.getByTestId('lib-becker.ar6203').click();
  await page.locator('svg.canvas').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-check^="no-cut:"]')).toContainText('Bezel only');
  await page.keyboard.press('Control+e');
  const dialog = page.getByTestId('export-dialog');
  await expect(dialog).toContainText('Front cuts from 0 of 1');
  await expect(dialog).toContainText(/AR6203.*Bezel only · no cut geometry/);
  await expect(dialog).toContainText('rear outline missing');
  await expect(dialog).toContainText('unknown depth');
  const download = page.waitForEvent('download');
  await dialog.getByTestId('export-cut-svg').click();
  const svg = readFileSync(await (await download).path(), 'utf8');
  expect(svg).toContain('AR6203');
  expect(svg).toContain('Bezel only');
});

test('fit includes the battery and the first FLARM error leads to the precise pin', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(shared);
  await page.getByRole('button', { name: 'Schematic', exact: true }).click();
  await expect(page.locator('.schem-block').filter({ hasText: 'Battery' }).first()).toBeInViewport({ ratio: 0.99 });
  await page.keyboard.press('Control+e');
  await page.locator('.preflight button').filter({ hasText: 'FLARM display RJ12 +' }).first().click();
  const pin = page.getByTestId('pin-fdisp/RJ12/+');
  await expect(pin).toHaveClass(/is-start/);
  const canvas = (await page.getByTestId('schematic').boundingBox())!;
  const circle = (await pin.locator('circle').boundingBox())!;
  expect(circle.x + circle.width / 2).toBeCloseTo(canvas.x + canvas.width / 2, 0);
  expect(circle.y + circle.height / 2).toBeCloseTo(canvas.y + canvas.height / 2, 0);
  await expect(page.locator('.pin-detail')).toContainText('FLARM display RJ12 +');
  await page.getByRole('button', { name: 'Start wire here' }).click();
  await expect(pin).toHaveClass(/is-start/);
  await expect(page.getByTestId('tool-wire')).toHaveClass(/is-active/);
});

test('compact menus scroll within the viewport and shared phone links fit the panel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(shared);
  await expect(page.locator('.panel-outline')).toBeInViewport({ ratio: 0.99 });
  for (const width of [1024, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    await expect(page.locator('.check-counts')).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'Arrange', exact: true }).click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeInViewport({ ratio: 1 });
    await menu.getByRole('menuitem').last().scrollIntoViewIfNeeded();
    await expect(menu.getByRole('menuitem').last()).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByRole('button', { name: 'Arrange', exact: true }).click();
  }
});
