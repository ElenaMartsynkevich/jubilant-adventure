export const TEST_IDS = {
    login: {
        error: 'login-error',
        emailError: 'login-email-error',
        passwordError: 'login-password-error',
    },
    products: {
        // prefix: append "-<id>" in the test
        price: 'products-price',
        // prefix: append "-<id>" in the test
        productCard: 'products-product-card',
        productList: 'products-product-list',
        loadingState: 'products-loading',
        emptyState: 'products-empty',
        catalogError: 'products-catalog-error',
    },
    checkout: {
        emailError: 'checkout-email-error',
        error: 'checkout-error',
        orderNumber: 'checkout-order-number',
    },
    cart: {
        total: 'cart-total',
        // prefix: append "-<id>" in the test
        lineTotal: 'cart-line-total',
    },
} as const;

// Union of every test ID value, derived from TEST_IDS
export type TestId = {
    [Group in keyof typeof TEST_IDS]: (typeof TEST_IDS)[Group][keyof (typeof TEST_IDS)[Group]];
}[keyof typeof TEST_IDS];
