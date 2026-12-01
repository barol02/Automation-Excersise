import { test } from '../src/fixtures';
import { PRODUCTS } from '../src/shop-data';

test('Add Products in Cart', async ({ homePage, productsPage, cartPage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('products');
    await productsPage.verifyAllProductsPage();

    await productsPage.addToCart(PRODUCTS.blueTop);
    await productsPage.addToCartAndViewCart(PRODUCTS.menTshirt);

    await cartPage.verifyCartPage();
    await cartPage.verifyProduct(PRODUCTS.blueTop);
    await cartPage.verifyProduct(PRODUCTS.menTshirt);
});
