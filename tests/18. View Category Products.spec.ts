import { test, expect } from '../src/fixtures';

test('View Category Products', async ({ page, homePage, productsPage }) => {
    await homePage.goto();
    await expect(homePage.sidebar.categoryHeading).toBeVisible();

    await homePage.sidebar.openSubCategory('Women', 'Dress');
    await expect(page).toHaveURL(/\/category_products\/1$/);
    await expect(productsPage.gridTitle).toHaveText('Women - Dress Products');
    await expect(productsPage.productCards.first()).toBeVisible();

    await productsPage.sidebar.openSubCategory('Men', 'Tshirts');
    await expect(page).toHaveURL(/\/category_products\/3$/);
    await expect(productsPage.gridTitle).toHaveText('Men - Tshirts Products');
    await expect(productsPage.productCards.first()).toBeVisible();
});
