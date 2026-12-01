import { expect, type Locator, type Page } from '@playwright/test';
import { NavBar } from './NavBar';
import type { User } from '../user-data';

export class LoginPage {
    readonly page: Page;
    readonly navBar: NavBar;

    get loginTitle(): Locator { return this.page.getByText('Login to your account'); }
    get loginEmail(): Locator { return this.page.locator('form[action="/login"]').getByPlaceholder('Email Address'); }
    get loginPassword(): Locator { return this.page.locator('form[action="/login"]').getByPlaceholder('Password'); }
    get loginButton(): Locator { return this.page.getByRole('button', { name: 'Login' }); }
    get loginErrorMessage(): Locator { return this.page.getByText('Your email or password is incorrect!'); }
    get signupTitle(): Locator { return this.page.getByText('New User Signup!'); }
    get signupName(): Locator { return this.page.locator('form[action="/signup"]').getByPlaceholder('Name'); }
    get signupEmail(): Locator { return this.page.locator('form[action="/signup"]').getByPlaceholder('Email Address'); }
    get signupButton(): Locator { return this.page.getByRole('button', { name: 'Signup' }); }
    get existingUserErrorMessage(): Locator { return this.page.getByText('Email Address already exist!'); }

    constructor(page: Page) {
        this.page = page;
        this.navBar = new NavBar(page);
    }

    async signUpUser(user: User) {
        await expect(this.signupTitle).toBeVisible();
        await this.signupName.fill(user.name);
        await this.signupEmail.fill(user.email);
        await this.signupButton.click();
    }

    async signUpExistingUser(user: User) {
        await this.signUpUser(user);
        await expect(this.existingUserErrorMessage).toBeVisible();
    }

    async loginUser(email: string, password: string) {
        await expect(this.loginTitle).toBeVisible();
        await this.loginEmail.fill(email);
        await this.loginPassword.fill(password);
        await this.loginButton.click();
    }
}
