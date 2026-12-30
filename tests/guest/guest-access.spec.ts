import { test } from "../../playwright-utils/fixtures";

test.describe("Guest access", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("Guest user is redirected to Sign up page", async ({ pom }) => {
    await pom.homePage.likeFirstArticle();
    const userName = await pom.signUpPage.signUp();
    await pom.headerComponent.expectUserSignedIn(userName);
  });
});
