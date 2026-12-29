import { test, expect } from "../../playwright-utils/fixtures";

test.describe("Guest smoke", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("Home page loads", async ({ page }) => {
    await expect(page).toHaveURL("/");
  });

  test("Guest user sees Sign in button disabled", async ({ pom }) => {
    await pom.headerComponent.navigateToSignIn();
    await pom.signInPage.expectSignInButtonDisabled();
  });

  [
    {
      scenario: "incorrect email and correct password",
      email: "wrong.user@example.com",
      password: process.env.USER_PASSWORD!,
    },
    {
      scenario: "correct email and incorrect password",
      email: process.env.USER_EMAIL!,
      password: "WrongPassword123!",
    },
    {
      scenario: "incorrect email and incorrect password",
      email: "wrong.user@example.com",
      password: "WrongPassword123!",
    },
  ].forEach(({ scenario, email, password }) => {
    test(`Guest user sees error message on failed sign in - ${scenario}`, async ({
      pom,
    }) => {
      await pom.headerComponent.navigateToSignIn();
      await pom.signInPage.fillInSignInForm(email, password);
      await pom.signInPage.checkErrorMessage("email or password is invalid");
    });
  });
});
