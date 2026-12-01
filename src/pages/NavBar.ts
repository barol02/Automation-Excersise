import { expect, type Locator, type Page } from '@playwright/test';

export type NavLink =
    | 'home'
    | 'products'
    | 'cart'
    | 'signupLogin'
    | 'testCases'
    | 'apiTesting'
    | 'videoTutorials'
    | 'contactUs'
    | 'logout'
    | 'deleteAccountLink';

export class NavBar {
    private readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    // Link names start with an icon-font glyph (e.g. " Home"), so exact matching
    // doesn't work. Scoping to the header menu prevents clashes with other links.
    private get nav(): Locator { return this.page.locator('.shop-menu'); }

    get home(): Locator { return this.nav.getByRole('link', { name: 'Home' }); }
    get products(): Locator { return this.nav.getByRole('link', { name: 'Products' }); }
    get cart(): Locator { return this.nav.getByRole('link', { name: 'Cart' }); }
    get signupLogin(): Locator { return this.nav.getByRole('link', { name: 'Signup / Login' }); }
    get testCases(): Locator { return this.nav.getByRole('link', { name: 'Test Cases' }); }
    get apiTesting(): Locator { return this.nav.getByRole('link', { name: 'API Testing' }); }
    get videoTutorials(): Locator { return this.nav.getByRole('link', { name: 'Video Tutorials' }); }
    get contactUs(): Locator { return this.nav.getByRole('link', { name: 'Contact us' }); }
    get loggedInAs(): Locator { return this.nav.getByRole('listitem').filter({ hasText: 'Logged in as' }); }
    get logout(): Locator { return this.nav.getByRole('link', { name: 'Logout' }); }
    get deleteAccountLink(): Locator { return this.nav.getByRole('link', { name: 'Delete Account' }); }

    // Not part of the nav bar - shown on the page after deleting the account
    get accountDeletedMessage(): Locator { return this.page.getByText('ACCOUNT DELETED!'); }
    get continueButton(): Locator { return this.page.getByRole('link', { name: 'Continue' }); }

    async navigateTo(name: NavLink) {
        await this[name].click();
    }

    async verifyHomePageVisible() {
        await expect(this.page).toHaveURL(/automationexercise\.com\/?$/);
        await expect(this.home).toHaveCSS('color', 'rgb(255, 165, 0)');
    }

    async verifyLoggedInAs(userName: string) {
        await expect(this.loggedInAs).toContainText(userName);
    }

    async deleteAccount() {
        await this.navigateTo('deleteAccountLink');
        await expect(this.accountDeletedMessage).toBeVisible();
        await this.continueButton.click();
    }

    async logoutUser() {
        await this.navigateTo('logout');
        await expect(this.signupLogin).toBeVisible();
    }
}
