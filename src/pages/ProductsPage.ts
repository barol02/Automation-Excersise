import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import { Sidebar } from './Sidebar';
import { waitForPageScripts } from './page-ready';
import type { Product } from '../shop-data';

/**
 * Product grid pages: "All Products", search results, category and brand pages.
 * The home page uses the same grid, so these methods work there too.
 */
export class ProductsPage {
    readonly page: Page;
    readonly navBar: NavBar;
    readonly sidebar: Sidebar;

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
        this.sidebar = new Sidebar(page);
    }

    /** Heading above the grid: "All Products", "Searched Products", "Women - Dress Products", ... */
    get gridTitle(): Locator { return this.page.locator('.features_items h2.title'); }
    get productCards(): Locator { return this.page.locator('.features_items .product-image-wrapper'); }
    get productNames(): Locator { return this.page.locator('.features_items .productinfo p'); }
    get searchInput(): Locator { return this.page.locator('#search_product'); }
    get searchButton(): Locator { return this.page.locator('#submit_search'); }

    // "Added!" modal shown after adding a product to the cart
    get addedModal(): Locator { return this.page.locator('#cartModal'); }
    get continueShoppingButton(): Locator { return this.addedModal.getByRole('button', { name: 'Continue Shopping' }); }
    get viewCartLink(): Locator { return this.addedModal.getByRole('link', { name: 'View Cart' }); }

    async verifyAllProductsPage() {
        await expect(this.page).toHaveURL(/\/products$/);
        await expect(this.gridTitle).toHaveText('All Products');
        await expect(this.productCards.first()).toBeVisible();
    }

    async search(term: string) {
        await expect(this.searchInput).toBeVisible();
        await waitForPageScripts(this.page);
        await this.searchInput.fill(term);
        await this.searchButton.click();
        await expect(this.gridTitle).toHaveText('Searched Products');
    }

    async viewProduct(product: Product) {
        await this.page.locator(`.features_items a[href="/product_details/${product.id}"]`).click();
    }

    /** Adds a product and closes the "Added!" modal. */
    async addToCart(product: Product) {
        await this.addToCartById(product.id);
        await this.continueShoppingButton.click();
        await expect(this.addedModal).toBeHidden();
    }

    /** Adds a product and opens the cart from the "Added!" modal. */
    async addToCartAndViewCart(product: Product) {
        await this.addToCartById(product.id);
        await this.viewCartLink.click();
    }

    /** Adds every product currently shown in the grid. Returns their names. */
    async addAllShownToCart(): Promise<string[]> {
        const names = await this.productNames.allTextContents();
        const ids = await this.page.locator('.features_items .productinfo a.add-to-cart')
            .evaluateAll(links => links.map(link => Number(link.getAttribute('data-product-id'))));
        for (const id of ids) {
            await this.addToCartById(id);
            await this.continueShoppingButton.click();
            await expect(this.addedModal).toBeHidden();
        }
        return names;
    }

    private async addToCartById(id: number) {
        // Each card has two "Add to cart" buttons: one in the card and one in the hover overlay.
        const button = this.page.locator(`.features_items .productinfo a.add-to-cart[data-product-id="${id}"]`);
        await expect(button).toBeVisible();
        await waitForPageScripts(this.page);
        await button.click();
        await expect(this.addedModal.getByText('Your product has been added to cart.')).toBeVisible();
    }
}
