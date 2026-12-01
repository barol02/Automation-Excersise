import { test } from '../src/fixtures';
import { createUser } from '../src/user-data';
import { PRODUCTS } from '../src/shop-data';

test('Add review on product', async ({ homePage, productsPage, productDetailsPage }) => {
    const reviewer = createUser();

    await homePage.goto();
    await homePage.navBar.navigateTo('products');
    await productsPage.verifyAllProductsPage();

    await productsPage.viewProduct(PRODUCTS.blueTop);
    await productDetailsPage.writeReview(reviewer.name, reviewer.email, 'Great quality, fits well.');
});
