import { BasePage } from './basePage.js';
import { AdCard } from '../components/adCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто' });
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async reload() {
    await this.page.reload();
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  card(title) {
    const exactTitle = this.page.getByRole('heading', { name: title, exact: true });
    return new AdCard(this.cards.filter({ has: exactTitle }));
  }
}
