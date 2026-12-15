import { fileURLToPath } from 'node:url';
import { test, expect } from '../../fixtures/ads.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

const photoPath = fileURLToPath(new URL('test-photo.jpg', import.meta.url));

async function addFromCatalog(catalogPage, ad) {
  await catalogPage.open();
  await catalogPage.search(ad.title);
  const card = catalogPage.card(ad.title);
  await card.toggleFavorite();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
}

test('новое избранное пустое', async ({ page }) => {
  // Arrange
  const favoritesPage = new FavoritesPage(page);

  // Act
  await favoritesPage.open();

  // Assert
  await expect(favoritesPage.heading).toHaveText('Избранное');
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.cards).toHaveCount(0);
});

test('сердечко в каталоге добавляет объявление в избранное', async ({ page, ads }) => {
  // Arrange
  const ad = await ads.create(photoPath);
  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);
  await catalogPage.open();
  await catalogPage.search(ad.title);
  const catalogCard = catalogPage.card(ad.title);

  // Act
  await catalogCard.toggleFavorite();

  // Assert
  await expect(catalogCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await favoritesPage.open();
  const card = favoritesPage.card(ad.title);
  await expect(card.title).toHaveText(ad.title);
  await expect(card.link).toHaveAttribute('href', `/advertisements/${ad.id}`);
});

test('избранное сохраняется после обновления страницы', async ({ page, ads }) => {
  // Arrange
  const ad = await ads.create(photoPath);
  const favoritesPage = new FavoritesPage(page);
  await addFromCatalog(new CatalogPage(page), ad);
  await favoritesPage.open();
  const card = favoritesPage.card(ad.title);
  await expect(card.title).toHaveText(ad.title);

  // Act
  await favoritesPage.reload();

  // Assert
  await expect(card.link).toHaveAttribute('href', `/advertisements/${ad.id}`);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('сердечко в избранном удаляет объявление', async ({ page, ads }) => {
  // Arrange
  const ad = await ads.create(photoPath);
  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);
  await addFromCatalog(catalogPage, ad);
  await favoritesPage.open();
  const card = favoritesPage.card(ad.title);

  // Act
  await card.toggleFavorite();

  // Assert
  await expect(card.root).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await catalogPage.open();
  await catalogPage.search(ad.title);
  await expect(catalogPage.card(ad.title).favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений не удаляет избранное', async ({ page, ads }) => {
  // Arrange
  const first = await ads.create(photoPath);
  const second = await ads.create(photoPath);
  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);
  await addFromCatalog(catalogPage, first);
  await addFromCatalog(catalogPage, second);
  await favoritesPage.open();
  await expect(favoritesPage.cards).toHaveCount(2);

  // Act
  await favoritesPage.search(`нет-такого-${Date.now()}`);

  // Assert
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.cards).toHaveCount(0);

  // Act
  await favoritesPage.clearSearch();

  // Assert
  for (const ad of [first, second]) {
    const card = favoritesPage.card(ad.title);
    await expect(card.title).toHaveText(ad.title);
    await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  }
});
