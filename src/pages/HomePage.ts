import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';
import { waitForPageScripts } from './page-ready';

export class HomePage {
    readonly page: Page;
    readonly navBar: NavBar;
    readonly footer: Footer;
    readonly sidebar: Sidebar;

    get consentMessage(): Locator { return this.page.getByText('This site asks for consent to use your data'); }
    get consentButton(): Locator { return this.page.getByRole('button', { name: 'Consent' }); }

    /** Heading in the top carousel. Every slide has the same heading, so check the active one. */
    get sliderHeading(): Locator {
        return this.page.locator('#slider-carousel .item.active')
            .getByRole('heading', { name: 'Full-Fledged practice website for Automation Engineers' });
    }
    get scrollUpButton(): Locator { return this.page.locator('#scrollUp'); }

    get recommendedItemsHeading(): Locator { return this.page.getByRole('heading', { name: 'recommended items' }); }
    private get recommendedVisibleAddButtons(): Locator {
        return this.page.locator('.recommended_items .item.active a.add-to-cart');
    }
    get viewCartLink(): Locator { return this.page.locator('#cartModal').getByRole('link', { name: 'View Cart' }); }

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
        this.footer = new Footer(page);
        this.sidebar = new Sidebar(page);
    }

    async goto() {
        await this.page.goto('/');
    }

    /** Clicks "Consent" whenever the cookie consent dialog shows up. */
    async handleConsent() {
        await this.page.addLocatorHandler(this.consentMessage, async () => {
            await this.consentButton.click();
        });
    }

    /**
     * Adds the first product in the visible slide of the "recommended items" carousel
     * and returns its name. The carousel rotates on its own, so the product id is read
     * first and the click targets that exact product.
     */
    async addRecommendedItemToCart(): Promise<string> {
        await this.recommendedItemsHeading.scrollIntoViewIfNeeded();
        await expect(this.recommendedItemsHeading).toBeVisible();
        await waitForPageScripts(this.page);

        const id = await this.recommendedVisibleAddButtons.first().getAttribute('data-product-id');
        const card = this.page.locator('.recommended_items .productinfo')
            .filter({ has: this.page.locator(`a.add-to-cart[data-product-id="${id}"]`) });
        const name = await card.locator('p').textContent();

        await card.locator('a.add-to-cart').click();
        await this.viewCartLink.click();
        return name ?? '';
    }
}
