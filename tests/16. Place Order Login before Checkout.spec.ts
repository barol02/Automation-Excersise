import { test } from '../src/fixtures';
import { PRODUCTS, TEST_CARD } from '../src/shop-data';

test('Place Order: Login before Checkout', async ({
    homePage, productsPage, cartPage, loginPage, checkoutPage, paymentPage, registeredUser,
}) => {
    const products = [PRODUCTS.blueTop, PRODUCTS.menTshirt];

    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('signupLogin');

    await loginPage.loginUser(registeredUser.email, registeredUser.password);
    await homePage.navBar.verifyLoggedInAs(registeredUser.name);

    await homePage.navBar.navigateTo('products');
    await productsPage.addToCart(products[0]);
    await productsPage.addToCartAndViewCart(products[1]);
    await cartPage.verifyCartPage();

    await cartPage.proceedToCheckout();
    await checkoutPage.verifyCheckoutPage();
    await checkoutPage.verifyAddresses(registeredUser);
    await checkoutPage.verifyOrderContains(products);

    await checkoutPage.placeOrder('Please deliver between 9 and 17.');
    await paymentPage.payAndConfirm(TEST_CARD);
    await paymentPage.verifyOrderPlaced();

    await homePage.navBar.deleteAccount();
});
