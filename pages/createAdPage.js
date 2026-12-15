import { BasePage } from './basePage.js';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = this.form.locator('[data-marker="title-input"]');
    this.descriptionInput = this.form.locator('[data-marker="description-input"]');
    this.priceInput = this.form.locator('[data-marker="price-input"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = this.form.locator('[data-marker="quantity-section"] input');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
    this.titleError = this.form.locator('[data-marker="title-error"]');
    this.descriptionError = this.form.locator('[data-marker="description-error"]');
    this.photoError = this.form.locator('[data-marker="photo-error"]');
    this.priceLimitError = this.form.getByText('Цена не должна превышать 1 000 000 ₽', { exact: true });
    this.quantityLimitError = this.form.getByText('Количество не должно превышать 100', { exact: true });
    this.photoPreview = this.form.locator('[data-marker="photo-gallery"] img');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fill({ title, description, price, quantity }, photoPath) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.priceInput.fill(String(price));
    await this.photoInput.setInputFiles(photoPath);
    if (quantity !== undefined) {
      await this.quantityToggle.click();
      await this.quantityInput.fill(String(quantity));
    }
  }

  async submit() {
    await this.submitButton.click();
  }
}
