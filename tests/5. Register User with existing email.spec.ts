import { test } from '../src/fixtures';

test('Register User with existing email', async ({ homePage, loginPage, registeredUser }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.signUpExistingUser(registeredUser);
});
