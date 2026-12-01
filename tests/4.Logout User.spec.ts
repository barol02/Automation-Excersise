import { test } from '../src/fixtures';

test('Logout User', async ({ homePage, loginPage, registeredUser }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.loginUser(registeredUser.email, registeredUser.password);
    await homePage.navBar.verifyLoggedInAs(registeredUser.name);

    await homePage.navBar.logoutUser();
});
