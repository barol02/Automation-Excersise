import { test } from '../src/fixtures';

test('Register User', async ({ homePage, loginPage, signUpPage, newUser }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.signUpUser(newUser);
    await signUpPage.enterAccountInformation(newUser);
    await signUpPage.verifyAccountCreated();

    await homePage.navBar.verifyLoggedInAs(newUser.name);
});
