import { type Page, expect } from "@playwright/test";
import { generateUserData } from "../helpers/test-data";

export class SignUpPage {
  constructor(private page: Page) {}

  async signUp(): Promise<string> {
    const { userName, email, password } = generateUserData();

    const userNameInput = this.page.getByPlaceholder("Username");
    const emailInput = this.page.getByPlaceholder("Email");
    const passwordInput = this.page.getByPlaceholder("Password");
    const signUpButton = this.page.getByRole("button", { name: " Sign up " });
    await userNameInput.fill(userName);
    await emailInput.fill(email);
    await passwordInput.fill(password);

    const responsePromise = this.page.waitForResponse(
      (response) =>
        response.url().includes("api/users") &&
        response.request().method() === "POST",
    );
    await signUpButton.click();
    const response = await responsePromise;
    expect(response.status()).toBe(201);
    await expect(this.page).toHaveURL("/");
    return userName;
  }
}
