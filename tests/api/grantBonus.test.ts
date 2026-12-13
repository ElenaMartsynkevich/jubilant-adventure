import { randomUUID } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../../src/config.js';
import { createUserInState } from '../../src/test-data/createUserInState.js';
import { waitUntil } from '../../src/test-data/waitUntil.js';
import { ApiClient } from './client';

const baseUrl = process.env.API_BASE_URL ?? '';

type Money = { amount: number; currency: string };
type Account = {
    bonusBalance: Money;
    bonuses: { code: string; amount: Money; status: string }[];
};

describe.skipIf(baseUrl === '')('grant bonus', () => {
    test('a bonus granted by an admin becomes active and increases bonusBalance', async () => {
        const bonusCode = `AUTOTEST-${randomUUID().slice(0, 8)}`;
        const bonusAmount = 500;

        const api = new ApiClient(baseUrl);
        const created = await createUserInState('verified', api);

        const adminApi = new ApiClient(baseUrl);
        const adminLogin = await adminApi.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        expect(adminLogin.status).toBe(200);

        const userApi = api.withToken(created.token);
        const stateBefore = await userApi.request<Account>(
            `/users/${created.id}`,
        );
        expect(
            stateBefore.status,
            'Reading the user before the bonus must return 200',
        ).toBe(200);

        const grant = await adminApi.request<{ status: string }>(
            `/users/${created.id}/bonuses`,
            { method: 'POST', json: { code: bonusCode, amount: bonusAmount } },
        );
        expect(grant.status, 'Granting a bonus must be accepted with 202').toBe(
            202,
        );
        expect(
            grant.body.status,
            'A newly granted bonus must start as pending',
        ).toBe('pending');

        await waitUntil(
            async () => {
                const account = await userApi.request<Account>(
                    `/users/${created.id}`,
                );
                if (account.status !== 200) {
                    throw new Error(
                        `Failed to get user: status ${account.status}`,
                    );
                }
                return account.body.bonuses.some(
                    (bonus) =>
                        bonus.code === bonusCode && bonus.status === 'active',
                );
            },
            {
                timeoutMs: 10000,
                intervalMs: 200,
                message: `bonus ${bonusCode} to become active`,
            },
        );
        // 5. Assert: the bonus and bonusBalance
        const stateAfter = await userApi.request<Account>(
            `/users/${created.id}`,
        );
        expect(
            stateAfter.status,
            'Reading the user after the bonus must return 200',
        ).toBe(200);

        const bonus = stateAfter.body.bonuses.find(
            (item) => item.code === bonusCode,
        );
        expect(
            bonus,
            'The granted bonus must be in the user bonuses',
        ).toBeDefined();
        expect(bonus?.status, 'A newly granted bonus is active').toBe('active');
        expect(
            bonus?.amount,
            'Bonus amount should be equal to the given one',
        ).toEqual({
            amount: bonusAmount,
            currency: stateBefore.body.bonusBalance.currency,
        });
        // Amounts are integer minor units, so compare them as integers; never convert to major units (floats).
        expect(
            stateAfter.body.bonusBalance.amount,
            'BonusAmount is increased by the amount',
        ).toBe(stateBefore.body.bonusBalance.amount + bonusAmount);
        expect(
            stateAfter.body.bonusBalance.currency,
            'Currency was not changed',
        ).toEqual(stateBefore.body.bonusBalance.currency);
    }, 30000);
});
