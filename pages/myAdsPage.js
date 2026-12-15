import { BasePage } from './basePage.js';

export class MyAdsPage extends BasePage {
  constructor(page) {
    super(page);
    this.list = page.locator('[data-marker="my-ads-grid"]');
  }

  title(text) {
    return this.list.getByRole('heading', { name: text, exact: true });
  }
}
