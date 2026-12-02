import type { Locator, Page } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export interface CheckoutInfo {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}

export class ItemsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly inventoryItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortDropdown: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator('[data-test="title"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getAllItemNames(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }

  async getAllItemPrices(): Promise<number[]> {
    const rawPrices = await this.itemPrices.allInnerTexts();
    return rawPrices.map((text) => Number(text.replace('$', '')));
  }

  itemCardByName(productName: string): Locator {
    return this.inventoryItems.filter({ hasText: productName });
  }

  async addToCart(productName: string): Promise<void> {
    await this.itemCardByName(productName)
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }

  async removeFromCart(productName: string): Promise<void> {
    await this.itemCardByName(productName)
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  async openItemDetail(productName: string): Promise<void> {
    await this.itemNames.filter({ hasText: productName }).first().click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async completeCheckout(info: CheckoutInfo): Promise<void> {
    await this.page.getByRole('button', { name: 'Checkout' }).click();
    await this.page.getByPlaceholder('First Name').fill(info.firstName);
    await this.page.getByPlaceholder('Last Name').fill(info.lastName);
    await this.page.getByPlaceholder('Zip/Postal Code').fill(info.postalCode);
    await this.page.getByRole('button', { name: 'Continue' }).click();
    await this.page.getByRole('button', { name: 'Finish' }).click();
  }

  async logout(): Promise<void> {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}
