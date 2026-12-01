import { test, expect } from '../src/fixtures';

test('Search Products and Verify Cart After Login', async ({
    homePage, productsPage, cartPage, loginPage, registeredUser,
}) => {
    await homePage.goto();
    await homePage.navBar.navigateTo('products');
    await productsPage.verifyAllProductsPage();

    await productsPage.search('Jeans');
    const searchedNames = await productsPage.addAllShownToCart();
    expect(searchedNames.length).toBeGreaterThan(0);

    await homePage.navBar.navigateTo('cart');
    await expect(cartPage.productNames).toHaveText(searchedNames);

    await homePage.navBar.navigateTo('signupLogin');
    await loginPage.loginUser(registeredUser.email, registeredUser.password);
    await homePage.navBar.verifyLoggedInAs(registeredUser.name);

    // The cart must keep the same products after logging in
    await homePage.navBar.navigateTo('cart');
    await expect(cartPage.productNames).toHaveText(searchedNames);
});
