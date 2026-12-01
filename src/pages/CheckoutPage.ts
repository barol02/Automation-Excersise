import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import type { User } from '../user-data';
import type { Product } from '../shop-data';

export class CheckoutPage {
    readonly page: Page;
    readonly navBar: NavBar;

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
    }

    get addressDetailsHeading(): Locator { return this.page.getByRole('heading', { name: 'Address Details' }); }
    get reviewOrderHeading(): Locator { return this.page.getByRole('heading', { name: 'Review Your Order' }); }
    get deliveryAddress(): Locator { return this.page.locator('#address_delivery'); }
    get billingAddress(): Locator { return this.page.locator('#address_invoice'); }
    get commentInput(): Locator { return this.page.locator('textarea[name="message"]'); }
    get placeOrderButton(): Locator { return this.page.getByRole('link', { name: 'Place Order' }); }

    orderRow(product: Product): Locator { return this.page.locator(`tr#product-${product.id}`); }

    async verifyCheckoutPage() {
        await expect(this.page).toHaveURL(/\/checkout$/);
        await expect(this.addressDetailsHeading).toBeVisible();
        await expect(this.reviewOrderHeading).toBeVisible();
    }

    /** Checks that both the delivery and the billing address show the user's registration details. */
    async verifyAddresses(user: User) {
        for (const address of [this.deliveryAddress, this.billingAddress]) {
            await expect(address.locator('.address_firstname')).toHaveText(`${user.title}. ${user.firstName} ${user.lastName}`);
            await expect(address.locator('.address_address1')).toHaveText([user.company, user.address1, user.address2]);
            await expect(address.locator('.address_city')).toHaveText(`${user.city} ${user.state} ${user.zipcode}`);
            await expect(address.locator('.address_country_name')).toHaveText(user.country);
            await expect(address.locator('.address_phone')).toHaveText(user.mobileNumber);
        }
    }

    async verifyOrderContains(products: Product[]) {
        for (const product of products) {
            await expect(this.orderRow(product).locator('.cart_description h4')).toHaveText(product.name);
        }
    }

    async placeOrder(comment: string) {
        await this.commentInput.fill(comment);
        await this.placeOrderButton.click();
    }
}
