import { test } from '../src/fixtures';
import { PRODUCTS } from '../src/shop-data';

test('Verify Product quantity in Cart', async ({ homePage, productsPage, productDetailsPage, cartPage }) => {
    const quantity = 4;

    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('products');

    await productsPage.viewProduct(PRODUCTS.blueTop);
    await productDetailsPage.verifyProductDetails(PRODUCTS.blueTop);

    await productDetailsPage.addToCartWithQuantity(quantity);

    await cartPage.verifyCartPage();
    await cartPage.verifyProduct(PRODUCTS.blueTop, quantity);
});
