import { fileURLToPath } from 'node:url';
import { test, expect } from '../../fixtures/ads.fixture.js';
import { buildAdvertisement } from '../../helpers/advertisements.js';
import { AdPage } from '../../pages/adPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';

const photoPath = fileURLToPath(new URL('../../assets/test-photo.png', import.meta.url));

test('публикация: объявление есть в моих объявлениях, поиске и открывается', async ({ authedPage, ads }) => {
  // Arrange
  const data = buildAdvertisement();
  const createPage = new CreateAdPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const myAdsPage = new MyAdsPage(authedPage);
  const catalogPage = new CatalogPage(authedPage);
  const adPage = new AdPage(authedPage);
  ads.track(authedPage);
  await createPage.open();

  // Act и Assert: один путь пользователя
  await createPage.fill(data, photoPath);
  await createPage.submit();
  await expect(authedPage).not.toHaveURL(/\/advertisements\/create/);
  expect(ads.createRequests).toHaveLength(1);

  await mainPage.openProfile();
  await mainPage.openMyAds();
  await expect(myAdsPage.title(data.title)).toBeVisible();

  await catalogPage.open();
  await catalogPage.search(data.title);
  const card = catalogPage.card(data.title);
  await expect(card.title).toHaveText(data.title);

  await card.open();
  await expect(adPage.title).toHaveText(data.title);
  await expect(adPage.description).toHaveText(data.description);
  await expect(adPage.price).toHaveText('1 900 ₽');
  await expect(adPage.quantity).toHaveText(`В наличии ${data.quantity} шт.`);
  await expect(adPage.photo(data.title)).toBeVisible();
});

test('пустая форма показывает три ошибки и остаётся открытой', async ({ authedPage, ads }) => {
  // Arrange
  const createPage = new CreateAdPage(authedPage);
  ads.track(authedPage);
  await createPage.open();

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.titleError).toHaveText('Введите название объявления');
  await expect(createPage.descriptionError).toHaveText('Добавьте описание');
  await expect(createPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  await expect(createPage.form).toBeVisible();
  expect(ads.createRequests).toEqual([]);
});

test('цена 1 000 001 ₽ не принимается', async ({ authedPage, ads }) => {
  // Arrange
  const data = { ...buildAdvertisement(), price: 1_000_001, quantity: undefined };
  const createPage = new CreateAdPage(authedPage);
  ads.track(authedPage);
  await createPage.open();
  await createPage.fill(data, photoPath);
  await expect(createPage.photoPreview).toBeVisible();

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.priceLimitError).toBeVisible();
  await expect(createPage.titleInput).toHaveValue(data.title);
  await expect(createPage.descriptionInput).toHaveValue(data.description);
  await expect(createPage.priceInput).toHaveValue(/^1\s*000\s*001$/);
  await expect(createPage.photoPreview).toBeVisible();
  expect(ads.createRequests).toEqual([]);
});

test('количество 101 не принимается', async ({ authedPage, ads }) => {
  // Arrange
  const data = { ...buildAdvertisement(), quantity: 101 };
  const createPage = new CreateAdPage(authedPage);
  ads.track(authedPage);
  await createPage.open();
  await createPage.fill(data, photoPath);
  await expect(createPage.photoPreview).toBeVisible();

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.quantityLimitError).toBeVisible();
  await expect(createPage.titleInput).toHaveValue(data.title);
  await expect(createPage.descriptionInput).toHaveValue(data.description);
  await expect(createPage.priceInput).toHaveValue(/^1\s*900$/);
  await expect(createPage.quantityInput).toHaveValue('101');
  await expect(createPage.photoPreview).toBeVisible();
  expect(ads.createRequests).toEqual([]);
});

test('гость вместо формы создания видит вход', async ({ page }) => {
  // Arrange
  const createPage = new CreateAdPage(page);

  // Act
  await createPage.open();

  // Assert
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByRole('heading', { name: 'Вход в аккаунт' })).toBeVisible();
});
