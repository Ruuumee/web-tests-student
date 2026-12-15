import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileMenuItem = page.locator('[data-marker="profile-link"]');
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileMenuItem.click();
  }

  async openMyAds() {
    await this.myAdsLink.click();
  }
}
