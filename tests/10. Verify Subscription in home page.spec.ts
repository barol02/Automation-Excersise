import { test } from '../src/fixtures';
import { createUser } from '../src/user-data';

test('Verify Subscription in home page', async ({ homePage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();

    await homePage.footer.subscribe(createUser().email);
});
