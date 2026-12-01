import { expect, type Download, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import type { PaymentCard } from '../shop-data';

export class PaymentPage {
    readonly page: Page;
    readonly navBar: NavBar;

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
    }

    get nameOnCard(): Locator { return this.page.locator('[data-qa="name-on-card"]'); }
    get cardNumber(): Locator { return this.page.locator('[data-qa="card-number"]'); }
    get cvc(): Locator { return this.page.locator('[data-qa="cvc"]'); }
    get expiryMonth(): Locator { return this.page.locator('[data-qa="expiry-month"]'); }
    get expiryYear(): Locator { return this.page.locator('[data-qa="expiry-year"]'); }
    get payButton(): Locator { return this.page.locator('[data-qa="pay-button"]'); }

    // Order confirmation page (/payment_done/<id>)
    get orderPlacedHeading(): Locator { return this.page.locator('[data-qa="order-placed"]'); }
    get orderConfirmedMessage(): Locator { return this.page.getByText('Congratulations! Your order has been confirmed!'); }
    get downloadInvoiceButton(): Locator { return this.page.getByRole('link', { name: 'Download Invoice' }); }
    get continueButton(): Locator { return this.page.locator('[data-qa="continue-button"]'); }

    async payAndConfirm(card: PaymentCard) {
        await expect(this.page).toHaveURL(/\/payment$/);
        await this.nameOnCard.fill(card.nameOnCard);
        await this.cardNumber.fill(card.number);
        await this.cvc.fill(card.cvc);
        await this.expiryMonth.fill(card.expiryMonth);
        await this.expiryYear.fill(card.expiryYear);
        await this.payButton.click();
    }

    /**
     * The test case asks to check "Your order has been placed successfully!", but the site shows
     * that alert only for a split second before redirecting, so asserting it would be flaky.
     * The confirmation page that follows proves the same thing.
     */
    async verifyOrderPlaced() {
        await expect(this.page).toHaveURL(/\/payment_done\/\d+$/);
        await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
        await expect(this.orderConfirmedMessage).toBeVisible();
    }

    async downloadInvoice(): Promise<Download> {
        const downloadPromise = this.page.waitForEvent('download');
        await this.downloadInvoiceButton.click();
        return downloadPromise;
    }
}
