import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('LIFEBridge AI E2E & Accessibility', () => {
  test('renders compact first screen, supports Signal Dock + Bridge tabs + keyboard, and passes axe + CSP + overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });
    await page.addInitScript(() => {
      window.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __csp?: string[] }).__csp = [
          ...((window as unknown as { __csp?: string[] }).__csp ?? []),
          e.violatedDirective,
        ];
      });
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const lockButton = page.getByRole('button', { name: /Lock Signal/i });
    await expect(lockButton).toBeVisible();
    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 1200) {
      const box = await lockButton.boundingBox();
      expect(box).not.toBeNull();
      expect((box?.y ?? 9999) + (box?.height ?? 0)).toBeLessThanOrEqual(viewport.height);
    }

    const overflowInitial = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowInitial).toBe(false);

    const axeInitial = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeInitial.violations).toEqual([]);

    await page.getByRole('button', { name: 'Flood' }).click();
    await page.getByRole('button', { name: /Lock Signal/i }).click();
    await expect(page.getByRole('heading', { name: /Flood entrapment/i })).toBeVisible();

    const gapsTab = page.getByRole('tab', { name: /Gaps & Citations/i });
    await gapsTab.click();
    await expect(gapsTab).toHaveAttribute('aria-selected', 'true');

    await gapsTab.press('ArrowRight');
    const handoffTab = page.getByRole('tab', { name: /Share Handoff/i });
    await expect(handoffTab).toHaveAttribute('aria-selected', 'true');

    const axeAfterTabs = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeAfterTabs.violations).toEqual([]);

    await page.getByRole('button', { name: 'हिन्दी' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');

    const overflowAfter = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowAfter).toBe(false);

    const recordedCsp = await page.evaluate(
      () => (window as unknown as { __csp?: string[] }).__csp ?? [],
    );
    expect(recordedCsp).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('rejects disallowed cross-origin POST requests with 403', async ({ request }) => {
    const res = await request.post('/api/triage', {
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil-attacker.example',
      },
      data: {
        fragments: [{ id: 'F1', kind: 'text_message', text: 'Flood near station' }],
        context: {
          role: 'bystander',
          mobility: 'standard',
          language: 'en',
          locationHint: 'Station',
          peopleAffected: 1,
          vulnerablePresent: false,
        },
      },
    });
    expect(res.status()).toBe(403);
  });
});
