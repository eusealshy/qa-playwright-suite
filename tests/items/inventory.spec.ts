import { expect, test } from '@playwright/test';
import { ItemsPage } from '../../pages/ItemsPage';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Catálogo, Carrinho e Checkout', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login({ username: 'standard_user', password: 'secret_sauce' });
  });

  test('ordena produtos por nome de A a Z', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.sortBy('az');
    const names = await itemsPage.getAllItemNames();
    const expected = [...names].sort((a, b) => a.localeCompare(b));

    expect(names).toEqual(expected);
  });

  test('ordena produtos por nome de Z a A', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.sortBy('za');
    const names = await itemsPage.getAllItemNames();
    const expected = [...names].sort((a, b) => b.localeCompare(a));

    expect(names).toEqual(expected);
  });

  test('ordena produtos do menor para o maior preço', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.sortBy('lohi');
    const prices = await itemsPage.getAllItemPrices();
    const expected = [...prices].sort((a, b) => a - b);

    expect(prices).toEqual(expected);
  });

  test('ordena produtos do maior para o menor preço', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.sortBy('hilo');
    const prices = await itemsPage.getAllItemPrices();
    const expected = [...prices].sort((a, b) => b - a);

    expect(prices).toEqual(expected);
  });

  test('adiciona dois produtos ao carrinho e atualiza o contador', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.addToCart('Sauce Labs Backpack');
    await itemsPage.addToCart('Sauce Labs Bike Light');

    await expect(itemsPage.cartBadge).toHaveText('2');
  });

  test('remove produto do carrinho e oculta o contador quando zerado', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.addToCart('Sauce Labs Backpack');
    await expect(itemsPage.cartBadge).toHaveText('1');

    await itemsPage.removeFromCart('Sauce Labs Backpack');
    await expect(itemsPage.cartBadge).toBeHidden();
  });

  test('abre a página de detalhes do produto exibindo nome e preço', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.openItemDetail('Sauce Labs Fleece Jacket');

    await expect(page).toHaveURL(/inventory-item\.html/);
    await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(
      'Sauce Labs Fleece Jacket',
    );
    await expect(page.locator('[data-test="inventory-item-price"]')).toHaveText('$49.99');
  });

  test('finaliza um fluxo completo de compra (checkout E2E)', async ({ page }) => {
    const itemsPage = new ItemsPage(page);

    await itemsPage.addToCart('Sauce Labs Backpack');
    await itemsPage.openCart();
    await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(
      'Sauce Labs Backpack',
    );

    await itemsPage.completeCheckout({
      firstName: 'Gabriel',
      lastName: 'Amorim',
      postalCode: '59000-000',
    });

    await expect(page.locator('[data-test="complete-header"]')).toHaveText(
      'Thank you for your order!',
    );
  });
});
