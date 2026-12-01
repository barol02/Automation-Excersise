import { test, expect } from '../src/fixtures';

test("Verify Scroll Up using 'Arrow' button and Scroll Down functionality", async ({ homePage }) => {
    await homePage.goto();
    await homePage.navBar.verifyHomePageVisible();

    await homePage.footer.scrollToFooter();

    await homePage.scrollUpButton.click();
    await expect(homePage.sliderHeading).toBeInViewport();
});
