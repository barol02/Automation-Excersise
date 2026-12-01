import { test } from '../src/fixtures';
import { PRODUCTS } from '../src/shop-data';

test('Verify address details in checkout page', async ({
    homePage, productsPage, cartPage, loginPage, signUpPage, checkoutPage, newUser,
}) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.signUpUser(newUser);
    await signUpPage.enterAccountInformation(newUser);
    await signUpPage.verifyAccountCreated();
    await homePage.navBar.verifyLoggedInAs(newUser.name);

    await homePage.navBar.navigateTo('products');
    await productsPage.addToCartAndViewCart(PRODUCTS.blueTop);
    await cartPage.verifyCartPage();

    await cartPage.proceedToCheckout();
    await checkoutPage.verifyCheckoutPage();
    await checkoutPage.verifyAddresses(newUser);

    await homePage.navBar.deleteAccount();
});
