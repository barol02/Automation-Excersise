import { type Page } from '@playwright/test';

/**
 * Waits until the page has fully loaded.
 *
 * Many buttons on automationexercise.com (Add to cart, Search, Proceed To Checkout,
 * Subscribe, review and contact forms) only work once the site's JavaScript has attached
 * their click handlers. That happens late in page load. If a test clicks earlier, the click
 * silently does nothing and the test fails later with a confusing error.
 *
 * Call this after the element you want to use is visible. That way the wait is guaranteed
 * to apply to the new page, not the one you just navigated away from.
 */
export async function waitForPageScripts(page: Page) {
    await page.waitForLoadState('load');
}
