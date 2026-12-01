import { test } from '../src/fixtures';
import { PRODUCTS } from '../src/shop-data';

test('Verify All Products and product detail page', async ({ homePage, productsPage, productDetailsPage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();

    await homePage.navBar.navigateTo('products');
    await productsPage.verifyAllProductsPage();

    await productsPage.viewProduct(PRODUCTS.blueTop);
    await productDetailsPage.verifyProductDetails(PRODUCTS.blueTop);
});
