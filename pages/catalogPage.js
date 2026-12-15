import { BasePage } from './basePage.js';
import { AdCard } from '../components/adCard.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async search(text) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  card(title) {
    const exactTitle = this.page.getByRole('heading', { name: title, exact: true });
    return new AdCard(this.cards.filter({ has: exactTitle }));
  }
}
