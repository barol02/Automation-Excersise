import { test } from '../src/fixtures';
import { createUser } from '../src/user-data';

test('Verify Subscription in Cart page', async ({ homePage, cartPage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();

    await homePage.navBar.navigateTo('cart');
    await cartPage.verifyCartPage();

    await cartPage.footer.subscribe(createUser().email);
});
