import { test, expect } from '../src/fixtures';

test('Verify Test Cases Page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();

    await homePage.navBar.navigateTo('testCases');

    await expect(page).toHaveURL(/\/test_cases$/);
    await expect(page.locator('h2.title')).toHaveText('Test Cases');
});
