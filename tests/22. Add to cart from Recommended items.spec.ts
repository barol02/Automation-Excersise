import { test, expect } from '../src/fixtures';

test('Add to cart from Recommended items', async ({ homePage, cartPage }) => {
    await homePage.goto();

    const productName = await homePage.addRecommendedItemToCart();

    await cartPage.verifyCartPage();
    await expect(cartPage.productNames).toHaveText([productName]);
});
