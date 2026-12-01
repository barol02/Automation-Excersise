import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import { waitForPageScripts } from './page-ready';
import { formatPrice, type Product } from '../shop-data';

export class ProductDetailsPage {
    readonly page: Page;
    readonly navBar: NavBar;

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
    }

    private get info(): Locator { return this.page.locator('.product-information'); }
    get name(): Locator { return this.info.locator('h2'); }
    get category(): Locator { return this.info.getByText('Category:'); }
    get price(): Locator { return this.info.getByText(/^Rs\. \d+$/); }
    get availability(): Locator { return this.info.locator('p', { hasText: 'Availability:' }); }
    get condition(): Locator { return this.info.locator('p', { hasText: 'Condition:' }); }
    get brand(): Locator { return this.info.locator('p', { hasText: 'Brand:' }); }
    get quantityInput(): Locator { return this.page.locator('#quantity'); }
    get addToCartButton(): Locator { return this.info.getByRole('button', { name: 'Add to cart' }); }
    get viewCartLink(): Locator { return this.page.locator('#cartModal').getByRole('link', { name: 'View Cart' }); }

    // Review form
    get writeReviewHeading(): Locator { return this.page.getByRole('link', { name: 'Write Your Review' }); }
    get reviewName(): Locator { return this.page.locator('#review-form #name'); }
    get reviewEmail(): Locator { return this.page.locator('#review-form #email'); }
    get reviewText(): Locator { return this.page.locator('#review-form #review'); }
    get reviewSubmit(): Locator { return this.page.locator('#button-review'); }
    get reviewSuccess(): Locator { return this.page.locator('#review-section').getByText('Thank you for your review.'); }

    async verifyProductDetails(product: Product) {
        await expect(this.page).toHaveURL(new RegExp(`/product_details/${product.id}$`));
        await expect(this.name).toHaveText(product.name);
        await expect(this.category).toHaveText(`Category: ${product.category}`);
        await expect(this.price).toHaveText(formatPrice(product.price));
        await expect(this.availability).toContainText('In Stock');
        await expect(this.condition).toContainText('New');
        await expect(this.brand).toContainText(product.brand);
    }

    async addToCartWithQuantity(quantity: number) {
        await expect(this.quantityInput).toBeVisible();
        await waitForPageScripts(this.page);
        await this.quantityInput.fill(String(quantity));
        await this.addToCartButton.click();
        await this.viewCartLink.click();
    }

    async writeReview(name: string, email: string, review: string) {
        await expect(this.writeReviewHeading).toBeVisible();
        await waitForPageScripts(this.page);
        await this.reviewName.fill(name);
        await this.reviewEmail.fill(email);
        await this.reviewText.fill(review);
        await this.reviewSubmit.click();
        await expect(this.reviewSuccess).toBeVisible();
    }
}
