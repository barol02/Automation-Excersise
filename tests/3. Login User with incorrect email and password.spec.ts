import { test, expect } from '../src/fixtures';

test('Login User with incorrect email and password', async ({ homePage, loginPage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.loginUser('not_a_user@example.com', 'incorrect password');

    await expect(loginPage.loginErrorMessage).toBeVisible();
});
