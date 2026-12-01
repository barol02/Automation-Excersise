import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import type { User } from '../user-data';

export class SignUpPage {
    readonly page: Page;
    readonly navBar: NavBar;

    get titleMr(): Locator { return this.page.getByRole('radio', { name: 'Mr.', exact: true }); }
    get titleMrs(): Locator { return this.page.getByRole('radio', { name: 'Mrs.', exact: true }); }
    get name(): Locator { return this.page.locator('[data-qa="name"]'); }
    get email(): Locator { return this.page.locator('[data-qa="email"]'); }
    get password(): Locator { return this.page.locator('[data-qa="password"]'); }

    get birthDay(): Locator { return this.page.locator('[data-qa="days"]'); }
    get birthMonth(): Locator { return this.page.locator('[data-qa="months"]'); }
    get birthYear(): Locator { return this.page.locator('[data-qa="years"]'); }

    get firstName(): Locator { return this.page.locator('[data-qa="first_name"]'); }
    get lastName(): Locator { return this.page.locator('[data-qa="last_name"]'); }
    get company(): Locator { return this.page.locator('[data-qa="company"]'); }
    get address1(): Locator { return this.page.locator('[data-qa="address"]'); }
    get address2(): Locator { return this.page.locator('[data-qa="address2"]'); }
    get country(): Locator { return this.page.locator('[data-qa="country"]'); }
    get state(): Locator { return this.page.locator('[data-qa="state"]'); }
    get city(): Locator { return this.page.locator('[data-qa="city"]'); }
    get zipcode(): Locator { return this.page.locator('[data-qa="zipcode"]'); }
    get mobileNumber(): Locator { return this.page.locator('[data-qa="mobile_number"]'); }
    get createAccountButton(): Locator { return this.page.locator('[data-qa="create-account"]'); }

    get enterAccountInformationMessage(): Locator { return this.page.locator('.login-form').getByText('Enter Account Information'); }
    get newsletterCheckbox(): Locator { return this.page.getByLabel('Sign up for our newsletter!'); }
    get specialOffersCheckbox(): Locator { return this.page.getByLabel('Receive special offers from our partners!'); }
    get accountCreatedMessage(): Locator { return this.page.getByText('Account Created!'); }
    get continueButton(): Locator { return this.page.locator('[data-qa="continue-button"]'); }

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
    }

    async enterAccountInformation(user: User) {
        await expect(this.enterAccountInformationMessage).toBeVisible();
        await (user.title === 'Mr' ? this.titleMr : this.titleMrs).check();
        await expect(this.name).toHaveValue(user.name);
        await expect(this.email).toHaveValue(user.email);
        await this.password.fill(user.password);
        await this.birthDay.selectOption(user.birthDay);
        await this.birthMonth.selectOption(user.birthMonth);
        await this.birthYear.selectOption(user.birthYear);
        await this.newsletterCheckbox.check();
        await this.specialOffersCheckbox.check();

        await this.firstName.fill(user.firstName);
        await this.lastName.fill(user.lastName);
        await this.company.fill(user.company);
        await this.address1.fill(user.address1);
        await this.address2.fill(user.address2);
        await this.country.selectOption({ label: user.country });
        await this.state.fill(user.state);
        await this.city.fill(user.city);
        await this.zipcode.fill(user.zipcode);
        await this.mobileNumber.fill(user.mobileNumber);
        await this.createAccountButton.click();
    }

    async verifyAccountCreated() {
        await expect(this.accountCreatedMessage).toBeVisible();
        await this.continueButton.click();
    }
}
