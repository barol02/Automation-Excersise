import { expect, type Locator, type Page } from '@playwright/test';
import { waitForPageScripts } from './page-ready';

/** The page footer with the newsletter subscription form. Present on every page. */
export class Footer {
    private readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    get subscriptionHeading(): Locator { return this.page.locator('footer').getByRole('heading', { name: 'Subscription' }); }
    get emailInput(): Locator { return this.page.locator('#susbscribe_email'); }   // sic: the site's id has a typo
    get subscribeButton(): Locator { return this.page.locator('#subscribe'); }
    get successMessage(): Locator { return this.page.getByText('You have been successfully subscribed!'); }

    async scrollToFooter() {
        await this.subscriptionHeading.scrollIntoViewIfNeeded();
        await expect(this.subscriptionHeading).toBeInViewport();
    }

    async subscribe(email: string) {
        await this.scrollToFooter();
        await waitForPageScripts(this.page);
        await this.emailInput.fill(email);
        await this.subscribeButton.click();
        await expect(this.successMessage).toBeVisible();
    }
}
