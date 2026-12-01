import { readFile } from 'node:fs/promises';
import { test, expect } from '../src/fixtures';
import { PRODUCTS, TEST_CARD } from '../src/shop-data';

test('Download Invoice after purchase order', async ({
    homePage, productsPage, cartPage, loginPage, signUpPage, checkoutPage, paymentPage, newUser,
}, testInfo) => {
    const product = PRODUCTS.blueTop;

    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();
    await homePage.navBar.navigateTo('products');
    await productsPage.addToCartAndViewCart(product);
    await cartPage.verifyCartPage();

    await cartPage.proceedToCheckout();
    await cartPage.registerLoginLink.click();

    await loginPage.signUpUser(newUser);
    await signUpPage.enterAccountInformation(newUser);
    await signUpPage.verifyAccountCreated();
    await homePage.navBar.verifyLoggedInAs(newUser.name);

    await homePage.navBar.navigateTo('cart');
    await cartPage.proceedToCheckout();
    await checkoutPage.verifyCheckoutPage();
    await checkoutPage.verifyAddresses(newUser);
    await checkoutPage.verifyOrderContains([product]);

    await checkoutPage.placeOrder('Please deliver between 9 and 17.');
    await paymentPage.payAndConfirm(TEST_CARD);
    await paymentPage.verifyOrderPlaced();

    const download = await paymentPage.downloadInvoice();
    const invoicePath = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(invoicePath);
    const invoice = await readFile(invoicePath, 'utf8');
    expect(invoice).toContain(`${newUser.firstName} ${newUser.lastName}`);
    expect(invoice).toContain(String(product.price));

    await paymentPage.continueButton.click();
    await homePage.navBar.deleteAccount();
});
