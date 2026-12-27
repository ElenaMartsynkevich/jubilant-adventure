import { expect, test } from '@playwright/test';

test('Guest is asked to sign in instead of seeing the order form', async ({
    page,
}) => {
    await page.goto('/checkout');
    await expect(
        page.getByRole('heading', { name: 'Sign in before checkout' }),
        'Guest should see the sign-in block on /checkout',
    ).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Complete your order' }),
        'Guest should not see the Complete your order on /checkout',
    ).toBeHidden();
    await page.getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/login');
    await expect(
        page.getByRole('heading', { name: 'Sign in' }),
        'Guest should see the sign-in page on /login',
    ).toBeVisible();
});
