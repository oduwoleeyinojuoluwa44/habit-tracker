import { test, expect } from '@playwright/test';

test.describe('Habit Tracker app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('test@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('newuser@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
  });

  test('logs in an existing user and loads only that user\'s habits', async ({ page }) => {
    // User 1 signs up and creates habit
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('user1@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();
    
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('User 1 Habit');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-user-1-habit')).toBeVisible();
    
    await page.getByTestId('auth-logout-button').click();

    // User 2 signs up
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('user2@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.getByTestId('habit-card-user-1-habit')).not.toBeVisible();
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('test@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();

    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Drink Water');
    await page.getByTestId('habit-description-input').fill('8 glasses a day');
    await page.getByTestId('habit-save-button').click();

    await expect(page.getByTestId('habit-card-drink-water')).toBeVisible();
    await expect(page.getByText('8 glasses a day')).toBeVisible();
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('test@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();

    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Exercise');
    await page.getByTestId('habit-save-button').click();

    await expect(page.getByTestId('habit-streak-exercise')).toHaveText('0');
    await page.getByTestId('habit-complete-exercise').click();
    await expect(page.getByTestId('habit-streak-exercise')).toHaveText('1');
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('test@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();

    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Persistent Habit');
    await page.getByTestId('habit-save-button').click();

    await page.reload();
    await expect(page.getByTestId('habit-card-persistent-habit')).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('test@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();

    await page.getByTestId('auth-logout-button').click();
    await expect(page).toHaveURL(/\/login/);
    
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    // Navigate around to ensure assets are cached
    await page.goto('/login');
    await page.waitForTimeout(2000);
    await page.goto('/');
    await page.waitForTimeout(5000); // Wait for SW activation
    
    await context.setOffline(true);
    await page.reload();
    
    // We expect the app to still load something (not a browser crash page)
    // Checking for either the branding "HabitPulse" or the loading text
    await expect(page.locator('body')).toContainText(/HabitPulse|Loading/i, { timeout: 15000 });
  });
});
