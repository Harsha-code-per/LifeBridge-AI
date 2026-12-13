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
    await expect(handoffTab).toBeFocused();

    await handoffTab.press('Home');
    const actionsTab = page.getByRole('tab', { name: /Actions & Helplines/i });
    await expect(actionsTab).toHaveAttribute('aria-selected', 'true');
    await expect(actionsTab).toBeFocused();

    const axeAfterTabs = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeAfterTabs.violations).toEqual([]);

    await page.getByRole('button', { name: 'हिन्दी' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await expect(page.getByRole('group', { name: 'भाषा चुनें' })).toBeVisible();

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

  test('supports Gemini AI fusion provenance and reduced-motion accessibility', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/api/triage', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          category: 'medical_emergency',
          severityScore: 92,
          priority: 'P0',
          urgencyWindowMinutes: 20,
          humanImpactMetric: '20-min response window · 1 critical gaps · 4 resources matched',
          situationBrief: {
            headline: 'AI-fused medical trauma response',
            who: '1 person affected · reported by Bystander',
            where: 'Sector 14 Clinic',
            when: 'Just now',
            summary: 'Chest pain cardiac emergency verified.',
            extractedFacts: ['Chest pain', 'Shortness of breath'],
            verbatimQuotes: [{ fragmentId: 'F1', quote: 'chest pain' }],
          },
          missingFacts: [
            { id: 'g1', question: 'Age of patient?', whyItMatters: 'Cardiac protocol' },
          ],
          contradictions: [],
          actionSteps: [
            {
              id: 's1',
              horizon: 'now',
              title: 'Keep seated',
              instruction: 'Call 108 immediately.',
              reason: 'Reduces cardiac strain.',
              sourceTag: 'gemini',
            },
          ],
          resources: [
            {
              id: 'ambulance-108',
              name: '108 Medical Ambulance',
              category: 'Ambulance',
              contact: '108',
              actionType: 'call',
              rationale: 'Primary emergency ambulance',
              priority: 'P0',
            },
          ],
          handoffSummary: '[LIFEBridge P0] Medical Emergency at Sector 14 Clinic',
          provenance: {
            mode: 'gemini_plus_rules',
            modelUsed: 'gemini-3.5-flash-lite',
            cached: false,
            analyzedAt: new Date().toISOString(),
            fragmentCount: 1,
          },
        }),
      });
    });

    await page.goto('/');
    await page.getByRole('button', { name: /Lock Signal/i }).click();
    await expect(
      page.getByRole('heading', { name: /AI-fused medical trauma response/i }),
    ).toBeVisible();
    await expect(page.getByText(/Gemini AI \+ Safety Rules/i)).toBeVisible();

    const axeReduced = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeReduced.violations).toEqual([]);
  });
});
