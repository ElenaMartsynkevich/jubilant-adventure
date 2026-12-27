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
