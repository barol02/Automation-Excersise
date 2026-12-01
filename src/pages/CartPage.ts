import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import { Footer } from './Footer';
import { waitForPageScripts } from './page-ready';
import { formatPrice, type Product } from '../shop-data';

export class CartPage {
    readonly page: Page;
    readonly navBar: NavBar;
    readonly footer: Footer;

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
        this.footer = new Footer(page);
    }

    get rows(): Locator { return this.page.locator('#cart_info_table tbody tr[id^="product-"]'); }
    get productNames(): Locator { return this.rows.locator('.cart_description h4'); }
    get proceedToCheckoutButton(): Locator { return this.page.getByText('Proceed To Checkout'); }
    get emptyCartMessage(): Locator { return this.page.getByText('Cart is empty!'); }

    // Modal shown when a guest clicks "Proceed To Checkout"
    get registerLoginLink(): Locator { return this.page.locator('#checkoutModal').getByRole('link', { name: 'Register / Login' }); }

    row(product: Product): Locator { return this.page.locator(`#cart_info_table tr#product-${product.id}`); }

    async verifyCartPage() {
        await expect(this.page).toHaveURL(/\/view_cart$/);
        await expect(this.page.locator('.breadcrumb')).toContainText('Shopping Cart');
    }

    async verifyProduct(product: Product, quantity = 1) {
        const row = this.row(product);
        await expect(row.locator('.cart_description h4')).toHaveText(product.name);
        await expect(row.locator('.cart_price')).toHaveText(formatPrice(product.price));
        await expect(row.locator('.cart_quantity')).toHaveText(String(quantity));
        await expect(row.locator('.cart_total')).toHaveText(formatPrice(product.price * quantity));
    }

    async removeProduct(product: Product) {
        await expect(this.row(product)).toBeVisible();
        await waitForPageScripts(this.page);
        await this.row(product).locator('.cart_quantity_delete').click();
        await expect(this.row(product)).toHaveCount(0);
    }

    async proceedToCheckout() {
        await expect(this.proceedToCheckoutButton).toBeVisible();
        await waitForPageScripts(this.page);
        await this.proceedToCheckoutButton.click();
    }
}
