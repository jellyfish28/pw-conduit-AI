import type { Page } from "@playwright/test";
import { HeaderComponent } from "../pages/header-component";
import { HomePage } from "../pages/home-page";
import { EditorPage } from "../pages/editor-page";
import { ArticlePage } from "../pages/article-page";
import { SignInPage } from "../pages/sign-in-page";

export class PageManager {
  readonly headerComponent: HeaderComponent;
  readonly homePage: HomePage;
  readonly editorPage: EditorPage;
  readonly articlePage: ArticlePage;
  readonly signInPage: SignInPage;

  constructor(page: Page) {
    this.headerComponent = new HeaderComponent(page);
    this.homePage = new HomePage(page);
    this.editorPage = new EditorPage(page);
    this.articlePage = new ArticlePage(page);
    this.signInPage = new SignInPage(page);
  }
}
