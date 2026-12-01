import { test, expect } from '../src/fixtures';

test('Search Product', async ({ homePage, productsPage }) => {
    const searchTerm = 'Jeans';

    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('products');
    await productsPage.verifyAllProductsPage();

    await productsPage.search(searchTerm);

    // Every result must be related to the search term
    const names = await productsPage.productNames.allTextContents();
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
        expect(name.toLowerCase()).toContain(searchTerm.toLowerCase());
    }
});
