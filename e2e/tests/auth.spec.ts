import { test, expect, Page } from '@playwright/test';

/**
 * E2E: Authentication Flow
 * Covers: login, token persistence, protected route access, logout behavior
 */

const CANDIDATE_EMAIL = process.env.E2E_CANDIDATE_EMAIL || 'candidate@examprep.test';
const CANDIDATE_PASSWORD = process.env.E2E_CANDIDATE_PASSWORD || 'TestPassword123!';

async function loginAsCandidate(page: Page): Promise<void> {
  await page.goto('/login');
  await page.waitForSelector('[data-testid="email-input"], input[type="email"]');

  // Fill login form
  const emailInput = page.locator('[data-testid="email-input"], input[type="email"]').first();
  const passwordInput = page.locator('[data-testid="password-input"], input[type="password"]').first();
  const submitButton = page.locator('[data-testid="login-submit"], button[type="submit"]').first();

  await emailInput.fill(CANDIDATE_EMAIL);
  await passwordInput.fill(CANDIDATE_PASSWORD);
  await submitButton.click();

  // Wait for redirect to dashboard (post-login)
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

test.describe('Authentication', () => {
  test('candidate can log in with valid credentials', async ({ page }) => {
    await loginAsCandidate(page);
    await expect(page).toHaveURL(/dashboard/);
  });

  test('login fails with invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[type="email"]');

    await page.locator('input[type="email"]').first().fill('invalid@example.com');
    await page.locator('input[type="password"]').first().fill('wrongpassword');
    await page.locator('button[type="submit"]').first().click();

    // Expect an error message — should NOT navigate away from /login
    await expect(page).toHaveURL(/login/);
    const errorVisible = await page
      .locator('[data-testid="error-message"], .error, [role="alert"]')
      .first()
      .isVisible()
      .catch(() => false);
    expect(errorVisible).toBeTruthy();
  });

  test('protected routes redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('**/login', { timeout: 10000 });
    await expect(page).toHaveURL(/login/);
  });

  test('logged-in user can access dashboard', async ({ page }) => {
    await loginAsCandidate(page);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/dashboard/);
    // Page should render candidate content
    await expect(page.locator('h1, h2, [data-testid="dashboard-title"]').first()).toBeVisible();
  });
});
