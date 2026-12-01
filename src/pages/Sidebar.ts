import { type Locator, type Page } from '@playwright/test';

/** Left sidebar with the Category accordion and the Brands list (home, products, category and brand pages). */
export class Sidebar {
    private readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    get root(): Locator { return this.page.locator('.left-sidebar'); }
    get categoryHeading(): Locator { return this.root.getByRole('heading', { name: 'Category' }); }
    get brandsHeading(): Locator { return this.root.getByRole('heading', { name: 'Brands' }); }

    /** Top-level category toggle, e.g. "Women". */
    category(name: string): Locator { return this.page.locator(`#accordian a[href="#${name}"]`); }

    /** Sub-category link inside an expanded category, e.g. ("Women", "Dress"). */
    subCategory(category: string, name: string): Locator {
        return this.page.locator(`#accordian #${category}`).getByRole('link', { name, exact: true });
    }

    brand(name: string): Locator { return this.page.locator(`.brands-name a[href="/brand_products/${name}"]`); }

    async openSubCategory(category: string, name: string) {
        await this.category(category).click();
        await this.subCategory(category, name).click();
    }
}
