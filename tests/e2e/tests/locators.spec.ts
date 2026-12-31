import { expect, test } from '@playwright/test';
import { buildUser } from '../../../src/test-data/buildUser.js';
import { createUserInState } from '../../../src/test-data/createUserInState.js';
import { ApiClient } from '../../api/client.js';

const apiBaseURL = process.env.E2E_API_BASE_URL ?? 'http://127.0.0.1:3412';

test.describe('LoginPage locators', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
    });

    test('There is only 1 Email field on the Page', async ({ page }) => {
        await expect(
            page.getByRole('textbox', { name: 'Email' }),
            'Guest should see only one Email field on /login',
        ).toHaveCount(1);
    });

    test('There is only 1 Password field on the Page', async ({ page }) => {
        await expect(
            page.getByRole('textbox', { name: 'Password' }),
            'Guest should see only one Password field on /login',
        ).toHaveCount(1);
    });

    test('There is only 1 Sign in Button on the Page', async ({ page }) => {
        await expect(
            page.getByRole('button', { name: 'Sign in' }),
            'Guest should see only one Sign in Button on /login',
        ).toHaveCount(1);
    });

    test('There is only 1 Sign in Heading on the Page', async ({ page }) => {
        await expect(
            page.getByRole('heading', { name: 'Sign in' }),
            'Guest should see only one Sign in Heading on /login',
        ).toHaveCount(1);
    });

    test('A failed sign-in shows exactly one alert', async ({ page }) => {
        const user = buildUser();
        await page.getByRole('textbox', { name: 'Email' }).fill(user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(
            page.getByRole('alert'),
            'Guest should see only one alert on /login',
        ).toHaveCount(1);
    });

    test('Alert Role is the same for both', async ({ page }) => {
        const user = buildUser({ email: 'a@b' });
        await page.getByRole('textbox', { name: 'Email' }).fill(user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(
            page.getByRole('alert'),
            'An invalid email should show two alerts: the email field error and the general error on /login',
        ).toHaveCount(2);
    });

    test('Email error works with one CSS locator', async ({ page }) => {
        const user = buildUser({ email: 'a@b' });
        await page.getByRole('textbox', { name: 'Email' }).fill(user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(
            page.locator('#email-error'),
            'An invalid email shows an Email validation error on /login',
        ).toHaveCount(1);
    });

    test('Generic error appears with incorrect email', async ({ page }) => {
        const user = buildUser({ email: 'a@b' });
        await page.getByRole('textbox', { name: 'Email' }).fill(user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(
            page.locator('.auth-error'),
            'An invalid email shows Generic validation error on /login',
        ).toHaveCount(1);
    });

    test('After signing in, the page should show exactly one Orders link', async ({
        page,
    }) => {
        const api = new ApiClient(apiBaseURL);
        const created = await createUserInState('registered', api);

        await page
            .getByRole('textbox', { name: 'Email' })
            .fill(created.user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(created.user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            page.getByRole('link', { name: 'Orders', exact: true }),
            'A logged-in user should have only one View orders link',
        ).toHaveCount(1);
    });
});

test.describe('ProductsPage locators', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('There is only 1 Find your next favorite Heading on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('heading', { name: 'Find your next favorite' }),
            'A guest should see only one Find your next favorite Heading',
        ).toHaveCount(1);
    });

    test('There is only 1 Search products searchbox on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('searchbox', { name: 'Search products' }),
            'A guest should see only one Search products searchbox',
        ).toHaveCount(1);
    });

    test('There is only 1 Category select combobox on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('combobox', { name: 'Category' }),
            'A guest should see only one Category select combobox',
        ).toHaveCount(1);
    });

    test('There is only 1 Sort by select combobox on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('combobox', { name: 'Sort by' }),
            'A guest should see only one Sort by select combobox',
        ).toHaveCount(1);
    });

    test('There is only 1 Direction select combobox on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('combobox', { name: 'Direction' }),
            'A guest should see only one Direction select combobox',
        ).toHaveCount(1);
    });

    test('There is only 1 Search button on the Page', async ({ page }) => {
        await expect(
            page.getByRole('button', { name: 'Search' }),
            'A guest should see only one Search button',
        ).toHaveCount(1);
    });

    test('There is only 1 Product Result list on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('list', { name: 'Product results' }),
            'A guest should see only one Product Result list',
        ).toHaveCount(1);
    });

    test('There is only 1 Catalog pagination navigation on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('navigation', { name: 'Catalog pagination' }),
            'A guest should see only one Catalog pagination navigation',
        ).toHaveCount(1);
    });

    test('There is only 1 Next button on the Page', async ({ page }) => {
        await expect(
            page.getByRole('button', { name: 'Next' }),
            'A guest should see only one Next button',
        ).toHaveCount(1);
    });

    test('There is only 1 Previous button on the Page', async ({ page }) => {
        await expect(
            page.getByRole('button', { name: 'Previous' }),
            'A guest should see only one Previous button',
        ).toHaveCount(1);
    });

    test('There is only 1 Product link to Comet Mug on the Page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('link', { name: 'Comet Mug' }),
            'A guest should see only one Product link to Comet Mug',
        ).toHaveCount(1);
    });

    test('There is only 1 Product Card listitem of Comet Mug on the Page', async ({
        page,
    }) => {
        await expect(
            page
                .getByRole('list', { name: 'Product results' })
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' }),
            'A guest should see only one Product Card listitem of Comet Mug',
        ).toHaveCount(1);
    });

    test('There is only 1 Add to cart button in Comet Mug Card on the Page', async ({
        page,
    }) => {
        await expect(
            page
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .getByRole('button', { name: 'Add to cart' }),
            'A guest should see only one Add to cart button in Comet Mug Card',
        ).toHaveCount(1);
    });

    test('Add to cart without a card scope matches one button per product', async ({
        page,
    }) => {
        await expect(
            page.getByRole('button', { name: 'Add to cart' }),
            'Add to cart without a card scope matches one button per product',
        ).toHaveCount(3);
    });

    test('Comet Mug card has exactly one price', async ({ page }) => {
        await expect(
            page
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .getByText(/\$\d+\.\d{2}/),
            'Comet Mug card should have exactly one price',
        ).toHaveCount(1);
    });
});

test.describe('CartPage locators with a product in the cart', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        const api = new ApiClient(apiBaseURL);
        const created = await createUserInState('registered', api);

        await page
            .getByRole('textbox', { name: 'Email' })
            .fill(created.user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(created.user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            page.getByRole('link', { name: 'Orders', exact: true }),
            'After sign-in the Orders link should be visible',
        ).toBeVisible();

        await page
            .getByRole('listitem')
            .filter({ hasText: 'Comet Mug' })
            .getByRole('button', { name: 'Add to cart' })
            .click();
        await expect(
            page
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .getByText('Added to cart', { exact: true }),
            'After clicking Add to cart the Comet Mug card should confirm the product was added',
        ).toBeVisible();

        await page.getByRole('link', { name: 'Cart' }).click();
    });

    test('There is only 1 Review your order Heading on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page.getByRole('heading', { name: 'Review your order' }),
            'There should be only 1 Review your order Heading on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Cart items list on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page.getByRole('list', { name: 'Cart items' }),
            'There should be only 1 Cart items list on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Comet Mug on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page
                .getByRole('list', { name: 'Cart items' })
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' }),
            'There should be only 1 Comet Mug on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Comet Mug Heading on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page
                .getByRole('list', { name: 'Cart items' })
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .getByRole('heading', { name: 'Comet Mug' }),
            'There should be only 1 Comet Mug Heading on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Quantity field on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page.getByRole('spinbutton', { name: 'Quantity for Comet Mug' }),
            'There should be only 1 Quantity field on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Sum on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page
                .getByRole('list', { name: 'Cart items' })
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .locator('strong'),
            'There should be only 1 Sum on the Cart page with a product. he line total has no role or name, so it is found by CSS inside the Comet Mug line',
        ).toHaveCount(1);
    });

    test('There is only 1 Total amount on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page.locator('.cart-summary strong'),
            'There should be only 1 Total amount on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Continue to checkout link on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page.getByRole('link', { name: 'Continue to checkout' }),
            'There should be only 1 Continue to checkout link on the Cart page with a product',
        ).toHaveCount(1);
    });

    test('There is only 1 Update button on the Cart page with a product', async ({
        page,
    }) => {
        await expect(
            page
                .getByRole('list', { name: 'Cart items' })
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .getByRole('button', { name: 'Update' }),
            'There should be only 1 Update button on the Cart page with a product',
        ).toHaveCount(1);
    });
});

test.describe('CartPage locators with an empty cart', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        const api = new ApiClient(apiBaseURL);
        const created = await createUserInState('registered', api);

        await page
            .getByRole('textbox', { name: 'Email' })
            .fill(created.user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(created.user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            page.getByRole('link', { name: 'Orders', exact: true }),
            'After sign-in the Orders link should be visible',
        ).toBeVisible();

        await page.getByRole('link', { name: 'Cart' }).click();
    });

    test('There is only 1 Your cart is empty on the Cart page with an empty cart', async ({
        page,
    }) => {
        await expect(
            page.getByRole('heading', { name: 'Your cart is empty' }),
            'There should be only 1 Your cart is empty on the Cart page with an empty cart',
        ).toHaveCount(1);
    });

    test('There is only 1 Browse products link on the Cart page with an empty cart', async ({
        page,
    }) => {
        await expect(
            page.getByRole('link', { name: 'Browse products' }),
            'There should be only 1 Browse products link is on the Cart page with an empty cart',
        ).toHaveCount(1);
    });
});

test.describe('CheckoutPage locators for a guest', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/checkout');
    });

    test('There is only 1 Sign in Heading before checkout for a guest', async ({
        page,
    }) => {
        await expect(
            page.getByRole('heading', { name: 'Sign in before checkout' }),
            'There should be only 1 Sign in Heading before checkout for a guest',
        ).toHaveCount(1);
    });

    test('There is only 1 Sign in link before checkout for a guest', async ({
        page,
    }) => {
        await expect(
            page.getByRole('link', { name: 'Sign in' }),
            'There should be only 1 Sign in link before checkout for a guest',
        ).toHaveCount(1);
    });
});

test.describe('CheckoutPage locators for a signed-in user', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        const api = new ApiClient(apiBaseURL);
        const created = await createUserInState('registered', api);

        await page
            .getByRole('textbox', { name: 'Email' })
            .fill(created.user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(created.user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            page.getByRole('link', { name: 'Orders', exact: true }),
            'After sign-in the Orders link should be visible',
        ).toBeVisible();

        await page.getByRole('link', { name: 'Checkout', exact: true }).click();
    });

    test('There is only 1 Complete your order heading on Checkout page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('heading', { name: 'Complete your order' }),
            'There should be only 1 Complete your order heading on Checkout page',
        ).toHaveCount(1);
    });

    test('There is only 1 Email for order updates textbox on Checkout page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('textbox', { name: 'Email for order updates' }),
            'There should be only 1 Email for order updates textbox on Checkout page',
        ).toHaveCount(1);
    });

    test('There is only 1 Place order button on Checkout page', async ({
        page,
    }) => {
        await expect(
            page.getByRole('button', { name: 'Place order' }),
            'There should be only 1 Place order button on Checkout page',
        ).toHaveCount(1);
    });

    test('There is only 1 Email required alert on Checkout page', async ({
        page,
    }) => {
        await page
            .getByRole('textbox', { name: 'Email for order updates' })
            .fill('');
        await page.getByRole('button', { name: 'Place order' }).click();
        await expect(
            page.getByRole('alert').filter({ hasText: 'Email is required.' }),
            'There should be only 1 Email required alert on Checkout page',
        ).toHaveCount(1);
    });

    test('There is only 1 Checkout error block alert on Checkout page', async ({
        page,
    }) => {
        await page.getByRole('button', { name: 'Place order' }).click();
        await expect(
            page
                .getByRole('alert')
                .filter({ hasText: 'Checkout was not completed.' }),
            'There should be only 1 Checkout error block alert on Checkout page',
        ).toHaveCount(1);
    });
});

test.describe('CheckoutPage locators after an order is placed', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        const api = new ApiClient(apiBaseURL);
        const created = await createUserInState('registered', api);

        await page
            .getByRole('textbox', { name: 'Email' })
            .fill(created.user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(created.user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            page.getByRole('link', { name: 'Orders', exact: true }),
            'After sign-in the Orders link should be visible',
        ).toBeVisible();

        await page
            .getByRole('listitem')
            .filter({ hasText: 'Comet Mug' })
            .getByRole('button', { name: 'Add to cart' })
            .click();
        await expect(
            page
                .getByRole('listitem')
                .filter({ hasText: 'Comet Mug' })
                .getByText('Added to cart', { exact: true }),
            'After clicking Add to cart the Comet Mug card should confirm the product was added',
        ).toBeVisible();

        await page.getByRole('link', { name: 'Checkout', exact: true }).click();
        await page.getByRole('button', { name: 'Place order' }).click();
        await expect(
            page.getByRole('heading', { name: 'Thanks for your order' }),
            'After clicking Place order the Thanks for your order heading should be visible',
        ).toBeVisible();
    });

    test('There is only 1 Thanks for your order heading after completing order', async ({
        page,
    }) => {
        await expect(
            page.getByRole('heading', { name: 'Thanks for your order' }),
            'There should be only 1 Thanks for your order heading after completing order',
        ).toHaveCount(1);
    });

    test('There is only 1 Order status text after completing order', async ({
        page,
    }) => {
        await expect(
            page.getByText(/Order .+ is pending\./),
            'There should be only 1 Order status text after completing order',
        ).toHaveCount(1);
    });

    test('There is only 1 Order number after completing order', async ({
        page,
    }) => {
        await expect(
            page.locator('.checkout-page p strong'),
            'There should be only 1 Order number after completing order',
        ).toHaveCount(1);
    });

    test('There is only 1 View orders link after completing order', async ({
        page,
    }) => {
        await expect(
            page.getByRole('link', { name: 'View orders' }),
            'There should be only 1 View orders link after completing order',
        ).toHaveCount(1);
    });
});

test.describe('ProductsPage locators after user actions', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('There is only 1 No products found heading', async ({ page }) => {
        await page
            .getByRole('searchbox', { name: 'Search products' })
            .fill('any item');
        await page.getByRole('button', { name: 'Search' }).click();

        await expect(
            page.getByRole('heading', { name: 'No products found' }),
            'There should be only 1 No products found heading',
        ).toHaveCount(1);
    });

    test('There is only 1 Clear filters button', async ({ page }) => {
        await page
            .getByRole('searchbox', { name: 'Search products' })
            .fill('any item');
        await page.getByRole('button', { name: 'Search' }).click();

        await expect(
            page.getByRole('button', { name: 'Clear filters' }),
            'There should be only 1 Clear filters button',
        ).toHaveCount(1);
    });

    test('There is only 1 Sign in to add items link in Card', async ({
        page,
    }) => {
        const card = page
            .getByRole('listitem')
            .filter({ hasText: 'Comet Mug' });
        await card.getByRole('button', { name: 'Add to cart' }).click();

        await expect(
            card.getByRole('link', { name: 'Sign in to add items' }),
            'There should be only 1 Sign in to add items link in Card',
        ).toHaveCount(1);
    });

    test('There is only 1 Empty state block', async ({ page }) => {
        await page
            .getByRole('searchbox', { name: 'Search products' })
            .fill('any item');
        await page.getByRole('button', { name: 'Search' }).click();

        await expect(
            page.locator('.catalog-state'),
            'There should be only 1 Empty state block',
        ).toHaveCount(1);
    });
});

test.describe('ProductsPage locators for a signed-in user', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
        const api = new ApiClient(apiBaseURL);
        const created = await createUserInState('registered', api);

        await page
            .getByRole('textbox', { name: 'Email' })
            .fill(created.user.email);
        await page
            .getByRole('textbox', { name: 'Password' })
            .fill(created.user.password);
        await page.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            page.getByRole('link', { name: 'Orders', exact: true }),
            'After sign-in the Orders link should be visible',
        ).toBeVisible();
    });

    test('There is only 1 Added to cart message in Card', async ({ page }) => {
        const card = page
            .getByRole('listitem')
            .filter({ hasText: 'Comet Mug' });
        await card.getByRole('button', { name: 'Add to cart' }).click();

        await expect(
            card.getByText('Added to cart', { exact: true }),
            'There should be only 1 Added to cart message in Card',
        ).toHaveCount(1);
    });
});
