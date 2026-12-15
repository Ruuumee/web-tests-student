export class AdCard {
  constructor(root) {
    this.root = root;
    this.title = root.locator('[data-marker="ad-card-title"]');
    this.link = root.locator('a[href^="/advertisements/"]');
    this.favoriteButton = root.locator('[data-marker="favorite-button"]');
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
