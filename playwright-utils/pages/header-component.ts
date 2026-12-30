import { type Page, expect } from "@playwright/test";

export class HeaderComponent {
  constructor(private page: Page) {}

  async openNewArticle() {
    await this.page.getByRole("link", { name: "New Article" }).click();
    await expect(this.page).toHaveURL("/editor");
  }

  async openHome() {
    await this.page.getByRole("link", { name: "Home" }).click();
    await expect(this.page).toHaveURL("/");
  }

  async navigateToSignIn() {
    const signInLink = this.page.getByRole("link", { name: " Sign in " });
    await signInLink.click();
    await expect(this.page).toHaveURL("/login");
  }

  async expectUserSignedIn(userName: string) {
    await expect(
      this.page.getByRole("navigation").getByRole("link", { name: userName }),
    ).toBeVisible();
  }
}
