import { type Page, expect } from "@playwright/test";

export class SignInPage {
  constructor(private page: Page) {}

  async expectSignInButtonDisabled() {
    const signInButton = this.page.getByRole("button", { name: "Sign in" });
    await expect(signInButton).toBeDisabled();
  }

  async fillInSignInForm(username: string, password: string) {
    const usernameInput = this.page.getByPlaceholder("Email");
    const passwordInput = this.page.getByPlaceholder("Password");
    await usernameInput.fill(username);
    await passwordInput.fill(password);
    const signInButton = this.page.getByRole("button", { name: "Sign in" });
    await signInButton.click();
  }

  async checkErrorMessage(errorMessage: string) {
    const errorMessageElement = this.page
      .getByRole("listitem")
      .filter({ hasText: errorMessage });
    await expect(errorMessageElement).toBeVisible();
  }
}
