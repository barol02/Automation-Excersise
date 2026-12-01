import { test, expect } from '../src/fixtures';

test('View & Cart Brand Products', async ({ homePage, productsPage }) => {
    await homePage.goto();
    await homePage.navBar.navigateTo('products');
    await expect(productsPage.sidebar.brandsHeading).toBeVisible();

    await productsPage.sidebar.brand('Polo').click();
    await expect(productsPage.gridTitle).toHaveText('Brand - Polo Products');
    await expect(productsPage.productCards.first()).toBeVisible();

    await productsPage.sidebar.brand('H&M').click();
    await expect(productsPage.gridTitle).toHaveText('Brand - H&M Products');
    await expect(productsPage.productCards.first()).toBeVisible();
});
