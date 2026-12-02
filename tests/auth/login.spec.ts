import { expect, test } from '@playwright/test';
import { ItemsPage } from '../../pages/ItemsPage';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Autenticação — Login e proteção de rota', () => {
  test('faz login com credenciais válidas e exibe o catálogo', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const itemsPage = new ItemsPage(page);

    await loginPage.goto();
    await loginPage.login({ username: 'standard_user', password: 'secret_sauce' });

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(itemsPage.heading).toHaveText('Products');
    await expect(itemsPage.inventoryItems).toHaveCount(6);
  });

  test('bloqueia acesso de usuário suspenso (locked_out_user)', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login({ username: 'locked_out_user', password: 'secret_sauce' });

    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText('Sorry, this user has been locked out.');
  });

  test('exibe erro quando a senha está incorreta', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login({ username: 'standard_user', password: 'wrong_password' });

    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText('Username and password do not match');
  });

  test('exige preenchimento do campo usuário quando enviado vazio', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login({ username: '', password: 'secret_sauce' });

    await expect(loginPage.errorBanner).toContainText('Username is required');
  });

  test('impede acesso direto ao catálogo sem estar autenticado', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.goto('/inventory.html');

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorBanner).toContainText(
      "You can only access '/inventory.html' when you are logged in.",
    );
  });

  test('realiza logout e retorna para a tela inicial de login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const itemsPage = new ItemsPage(page);

    await loginPage.goto();
    await loginPage.login({ username: 'standard_user', password: 'secret_sauce' });
    await itemsPage.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });
});
