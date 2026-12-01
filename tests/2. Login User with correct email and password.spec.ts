import { test } from '../src/fixtures';

test('Login User with correct email and password', async ({ homePage, loginPage, registeredUser }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.loginUser(registeredUser.email, registeredUser.password);

    await homePage.navBar.verifyLoggedInAs(registeredUser.name);
});
