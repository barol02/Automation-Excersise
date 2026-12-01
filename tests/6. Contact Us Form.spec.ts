import { test } from '../src/fixtures';
import { createUser } from '../src/user-data';

test('Contact Us Form', async ({ homePage, contactUsPage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('contactUs');

    await contactUsPage.fillContactUsForm(createUser());

    await homePage.navBar.verifyHomePageVisible();
});
