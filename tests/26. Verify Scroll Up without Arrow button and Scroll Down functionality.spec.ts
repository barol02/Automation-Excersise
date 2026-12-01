import { test, expect } from '../src/fixtures';

test("Verify Scroll Up without 'Arrow' button and Scroll Down functionality", async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();

    await homePage.footer.scrollToFooter();

    // Scroll back up like a user would, without the arrow button
    await page.mouse.wheel(0, -100_000);
    await expect(homePage.sliderHeading).toBeInViewport();
});
