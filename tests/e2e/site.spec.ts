import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/about/', '/projects/', '/projects/heavy-vehicle-security/', '/blog/', '/blog/ssh-key-authentication/', '/blog/tags/ssh/', '/life/'];

const MAX_PAGE_BYTES = 1_000_000;

/** Collects console errors, uncaught exceptions and CSP violations while a page loads. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

for (const path of PAGES) {
  test.describe(path, () => {
    test('loads without errors or CSP violations', async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });

    test('loads every request successfully within the page weight budget', async ({ page }) => {
      const failed: string[] = [];
      const sizes: Promise<number>[] = [];
      page.on('requestfailed', (r) => failed.push(r.url()));
      page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
      page.on('requestfinished', (r) => sizes.push(r.sizes().then((s) => s.responseBodySize)));
      await page.goto(path, { waitUntil: 'networkidle' });
      const bytes = (await Promise.all(sizes)).reduce((sum, n) => sum + n, 0);
      expect(failed).toEqual([]);
      expect(bytes).toBeGreaterThan(0);
      expect(bytes).toBeLessThan(MAX_PAGE_BYTES);
    });

    test('has no detectable WCAG 2.2 AA violations', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  });
}

test('main navigation reaches every section', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const [label, url, heading] of [
    ['About', '/about/', "Hi, I'm Dev."],
    ['Work', '/projects/', 'Research & projects'],
    ['Writing', '/blog/', 'Notes from the lab'],
    ['Off the clock', '/life/', 'The human behind the terminal.'],
  ] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
  }
});

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('a reader can open a post from the blog index and find its tags', async ({ page }) => {
  await page.goto('/blog/');
  await page.getByRole('link', { name: /Passwordless SSH Keys/ }).click();
  await expect(page).toHaveURL('/blog/ssh-key-authentication/');
  await expect(page.locator('time').first()).toHaveAttribute('datetime', /2025-02-13/);
  await page.getByRole('link', { name: '#SSH' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('#SSH');
});

test('project cards link to their detail pages', async ({ page }) => {
  await page.goto('/projects/');
  await page.getByRole('link', { name: 'Real-time driver identification' }).click();
  await expect(page).toHaveURL('/projects/driver-identification/');
  await expect(page.getByRole('link', { name: /Read the report/ })).toHaveAttribute('rel', /noopener/);
});

test('unknown URLs show the 404 page', async ({ page }) => {
  const res = await page.goto('/this-does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing at this address.');
});

test('old MkDocs URLs redirect to their new home', async ({ page }) => {
  await page.goto('/blog/2025/02/13/unified-ssh-key-based-authentication-setup-linux-windows-clients/');
  await expect(page).toHaveURL('/blog/ssh-key-authentication/');
});

test('page fits a phone screen without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('content stays visible without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Research & projects' })).toBeVisible();
  await expect(page.locator('.reveal-pending')).toHaveCount(0);
  await context.close();
});

test('the CSP blocks an injected inline script', async ({ page }) => {
  await page.goto('/');
  const ran = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.__injected = true';
    document.body.append(script);
    return '__injected' in window;
  });
  expect(ran).toBe(false);
});
