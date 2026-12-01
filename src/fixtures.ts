import { test as base } from '@playwright/test';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentPage } from './pages/PaymentPage';
import { createUser, type User } from './user-data';
import { createAccountViaApi, deleteAccountViaApi } from './api';

type Fixtures = {
    homePage: HomePage;
    loginPage: LoginPage;
    signUpPage: SignUpPage;
    contactUsPage: ContactUsPage;
    productsPage: ProductsPage;
    productDetailsPage: ProductDetailsPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;
    paymentPage: PaymentPage;
    /** Fresh user data that does NOT exist on the site yet. Deleted after the test if it was created. */
    newUser: User;
    /** A user that already exists on the site (created through the API). Deleted after the test. */
    registeredUser: User;
};

export const test = base.extend<Fixtures>({
    page: async ({ page }, use) => {
        // Block ad domains - ads and video overlays make the site flaky.
        await page.route('**/*google*ads**', route => route.abort());
        await page.route('**/*googlesyndication.com/**', route => route.abort());
        await page.route('**/*doubleclick.net/**', route => route.abort());
        await page.route('**/*adservice*/**', route => route.abort());
        await use(page);
    },

    homePage: async ({ page }, use) => {
        const homePage = new HomePage(page);
        await homePage.handleConsent();
        await use(homePage);
    },
    loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
    signUpPage: async ({ page }, use) => { await use(new SignUpPage(page)); },
    contactUsPage: async ({ page }, use) => { await use(new ContactUsPage(page)); },
    productsPage: async ({ page }, use) => { await use(new ProductsPage(page)); },
    productDetailsPage: async ({ page }, use) => { await use(new ProductDetailsPage(page)); },
    cartPage: async ({ page }, use) => { await use(new CartPage(page)); },
    checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)); },
    paymentPage: async ({ page }, use) => { await use(new PaymentPage(page)); },

    newUser: async ({ request }, use) => {
        const user = createUser();
        await use(user);
        await deleteAccountViaApi(request, user);
    },

    registeredUser: async ({ request }, use) => {
        const user = createUser();
        await createAccountViaApi(request, user);
        await use(user);
        await deleteAccountViaApi(request, user);
    },
});

export { expect } from '@playwright/test';
