import { expect, type APIRequestContext } from '@playwright/test';
import type { User } from './user-data';

/**
 * Thin wrapper around the automationexercise.com API, used to set up and
 * clean up test accounts without going through the UI.
 * The API always answers HTTP 200; the real status is `responseCode` in the body.
 */

export async function createAccountViaApi(request: APIRequestContext, user: User) {
    const response = await request.post('/api/createAccount', {
        form: {
            name: user.name,
            email: user.email,
            password: user.password,
            title: user.title,
            birth_date: user.birthDay,
            birth_month: user.birthMonth,
            birth_year: user.birthYear,
            firstname: user.firstName,
            lastname: user.lastName,
            company: user.company,
            address1: user.address1,
            address2: user.address2,
            country: user.country,
            zipcode: user.zipcode,
            state: user.state,
            city: user.city,
            mobile_number: user.mobileNumber,
        },
    });
    const body = await response.json();
    expect(body.responseCode, `createAccount failed: ${body.message}`).toBe(201);
}

/** Deletes the account if it exists. Safe to call for accounts that are already gone. */
export async function deleteAccountViaApi(request: APIRequestContext, user: User) {
    await request.delete('/api/deleteAccount', {
        form: { email: user.email, password: user.password },
    });
}
