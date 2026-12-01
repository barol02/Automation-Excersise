import { test } from '../src/fixtures';
import { PRODUCTS } from '../src/shop-data';

test('Remove Products From Cart', async ({ homePage, productsPage, cartPage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('products');

    await productsPage.addToCart(PRODUCTS.blueTop);
    await productsPage.addToCartAndViewCart(PRODUCTS.menTshirt);
    await cartPage.verifyCartPage();

    await cartPage.removeProduct(PRODUCTS.blueTop);

    // The other product must still be in the cart
    await cartPage.verifyProduct(PRODUCTS.menTshirt);
});
