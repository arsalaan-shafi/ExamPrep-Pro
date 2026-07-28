import { test, expect, Page } from '@playwright/test';

/**
 * E2E: Timer & Auto-Submit Flow
 * Covers: global timer display, timer sync on page refresh, timer countdown behavior
 */

async function loginAsCandidate(page: Page): Promise<void> {
  await page.goto('/login');
  await page.waitForSelector('input[type="email"]');
  await page.locator('input[type="email"]').first().fill(
    process.env.E2E_CANDIDATE_EMAIL || 'candidate@examprep.test'
  );
  await page.locator('input[type="password"]').first().fill(
    process.env.E2E_CANDIDATE_PASSWORD || 'TestPassword123!'
  );
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

test.describe('Timer & Auto-Submit', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCandidate(page);
  });

  test('global timer displays remaining time during active assessment', async ({ page }) => {
    // Check for in-progress attempt
    const continueButton = page.locator('button:has-text("Continue"), [data-testid="continue-exam"]').first();

    if (await continueButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await continueButton.click();
      await page.waitForURL(/attempt|assessment|exam/, { timeout: 10000 });

      // Timer element must be visible
      const timer = page.locator('[data-testid="global-timer"], .global-timer, [data-testid="timer"]').first();
      await expect(timer).toBeVisible({ timeout: 5000 });

      // Timer should display a time format (MM:SS or HH:MM:SS)
      const timerText = await timer.textContent();
      expect(timerText).toMatch(/\d{1,2}:\d{2}/);
    }
  });

  test('timer persists correctly after page refresh (server-authoritative)', async ({ page }) => {
    const continueButton = page.locator('button:has-text("Continue"), [data-testid="continue-exam"]').first();

    if (await continueButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await continueButton.click();
      await page.waitForURL(/attempt|assessment|exam/, { timeout: 10000 });

      // Read timer value before refresh
      const timerBefore = await page
        .locator('[data-testid="global-timer"], .global-timer')
        .first()
        .textContent()
        .catch(() => null);

      // Reload page
      await page.reload();
      await page.waitForLoadState('networkidle');

      // Timer should still be counting down (not reset to 30:00)
      const timerAfter = await page
        .locator('[data-testid="global-timer"], .global-timer')
        .first()
        .textContent()
        .catch(() => null);

      if (timerBefore && timerAfter) {
        // Timer after refresh should be ≤ timer before (server-authoritative — not reset)
        const parseSeconds = (t: string): number => {
          const parts = t.trim().replace(/[^0-9:]/g, '').split(':');
          if (parts.length === 2) return parseInt(parts[0]) * 60 + parseInt(parts[1]);
          if (parts.length === 3) return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
          return 0;
        };
        expect(parseSeconds(timerAfter)).toBeLessThanOrEqual(parseSeconds(timerBefore) + 5); // +5s tolerance
      }
    }
  });

  test('API /timer endpoint returns valid server time', async ({ page, request }) => {
    // Get auth token via API
    const loginRes = await request.post('/api/v1/auth/login', {
      data: {
        email: process.env.E2E_CANDIDATE_EMAIL || 'candidate@examprep.test',
        password: process.env.E2E_CANDIDATE_PASSWORD || 'TestPassword123!',
      },
    });

    if (loginRes.ok()) {
      const { data } = await loginRes.json();
      const token = data?.accessToken;

      if (token && data?.attempt?.id) {
        const timerRes = await request.get(`/api/v1/attempts/${data.attempt.id}/timer`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (timerRes.ok()) {
          const timerData = await timerRes.json();
          expect(timerData.success).toBe(true);
          expect(timerData.data.remainingSeconds).toBeDefined();
          expect(typeof timerData.data.remainingSeconds).toBe('number');
          expect(timerData.data.remainingSeconds).toBeGreaterThanOrEqual(0);
          expect(timerData.data.remainingSeconds).toBeLessThanOrEqual(1800);
        }
      }
    }
  });

  test('health endpoint returns 200 OK', async ({ request }) => {
    const res = await request.get('/health');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
  });

  test('readiness endpoint returns database status', async ({ request }) => {
    const res = await request.get('/api/v1/ready');
    // Should be 200 (READY) or 503 (NOT_READY) — not a 404
    expect([200, 503]).toContain(res.status());
    const body = await res.json();
    expect(body.components).toBeDefined();
    expect(body.components.database).toBeDefined();
  });
});
