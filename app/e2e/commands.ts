import { expect, type Page } from '@playwright/test';

/** Wait for the editor to mount before typing shortcuts, including after a cold navigation. */
export async function runCommand(page: Page, name: string) {
  await page.locator('.app[data-ready="true"]').waitFor();
  await page.keyboard.press('Control+k');
  const input = page.getByPlaceholder('Type a command');
  await expect(input).toBeFocused();
  await input.fill(name);
  await input.press('Enter');
}
