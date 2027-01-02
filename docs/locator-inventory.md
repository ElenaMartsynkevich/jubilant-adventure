# Locator inventory

Locators are listed in order of preference: role and accessible name, test ID, CSS.
Test IDs use `data-testid` (Playwright default, no custom `testIdAttribute`).

## LoginPage (`/login`)

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Email field | type | `getByRole('textbox', { name: 'Email' })` | `getByLabel('Email')` | label wraps the input |
| Password field | type | `getByRole('textbox', { name: 'Password' })` | `getByLabel('Password')` | label wraps the input; resolves to exactly one element |
| Sign in button | click | `getByRole('button', { name: 'Sign in' })` |  `form button[type="submit"]` | name changes to "Signing in..." and the button is disabled while loading |
| Sign in heading | assert visible | `getByRole('heading', { name: 'Sign in' })` | `locator('#login-title')` | same text as the button, but a different role, so no conflict |
| General sign-in error | assert text | `getByRole('alert')` | CSS `.auth-error` | `role="alert"` but no accessible name; text is dynamic and comes from server ("Invalid email or password", "Request validation failed", "Sign in failed."); CSS .auth-error finds one element; need to add a test ID (`login-error`); alert is one till there is one error: if email is incorrect, there are two alerts |
| Email field error | assert text | `getByRole('alert')` | CSS `#email-error` | rendered only when the API returns a field error for `email`; cleared on each submit; #email-error finds one element; text comes from the server; `role="alert"` but no accessible name; test ID `login-email-error` requested in issue #7 |
| Password field error | assert text | `getByRole('alert')` | CSS `#password-error` | Could not be reproduced on the test environment (a wrong password of any length gives only the general error), so #password-error is unverified; test ID `login-password-error` requested in issue #7 |

### No reliable option

- Field errors (email, password) and the general sign-in error: all three are `role="alert"` without an accessible name, and the text comes from the server. When several are visible at once, role alone cannot tell them apart. Request test IDs for each.
- Browser validation bubbles with empty email field or with email without @ are not elements of the page, they don't have alert role, the form is not sent.

## Header navigation (all pages)

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Orders link | click | `getByRole('link', { name: 'Orders', exact: true })` | `locator('nav a[href="/orders"]')` | only for logged-in users; exact: true, because the other link calls 'View orders' |
| Cart link | click | `getByRole('link', { name: 'Cart' })` | `locator('nav a[href="/cart"]')` | client-side navigation keeps the cart; page.goto('/cart') reloads the page and empties it |
| Checkout link | click | `getByRole('link', { name: 'Checkout', exact: true })` | `locator('nav a[href="/checkout"]')` | exact: true, because the cart has 'Continue to checkout' |
| Primary navigation | scope | `getByRole('navigation', { name: 'Primary navigation' })` | `locator('header.site-header nav')` | reference point for links |

## ProductsPage (`/`)

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Find your next favorite heading | assert visible | `getByRole('heading', { name: 'Find your next favorite' })` | `locator('#catalog-title')` | text is static |
| Search products searchbox | type | `getByRole('searchbox', { name: 'Search products' })` | `getByPlaceholder('Search by name or description')` | Search by name or description is a placeholder |
| Category select combobox | selectOption | `getByRole('combobox', { name: 'Category' })` | `getByLabel('Category')` | Category is a drop-down field |
| Sort by select combobox | selectOption | `getByRole('combobox', { name: 'Sort by' })` | `getByLabel('Sort by')` | Sort by is a drop-down field with selected value 'Name' by default |
| Direction select combobox | selectOption | `getByRole('combobox', { name: 'Direction' })` | `getByLabel('Direction')` | Direction is a drop-down field with selected value 'Ascending' by default |
| Search button | click | `getByRole('button', { name: 'Search' })` | `locator('form.catalog-controls button[type="submit"]')` | submit-button for filters |
| Catalog error block alert | assert block | `getByRole('alert')`  | `locator('.catalog-state--error')` | alert is without name; not verified: the state cannot be triggered on the test environment without faking the API response; test ID `products-catalog-error` requested in issue #7 |
| Catalog unavailable heading | assert visible | `getByRole('heading', { name: 'Catalog unavailable' })` | `locator('.catalog-state--error h2')` | block appears if there is an error during loading; not verified: the state cannot be triggered on the test environment without faking the API response |
| Catalog unavailable hint | assert visible | no reliable option | `locator('.catalog-state--error p')` | text comes from the API, so do not match on it; not verified: the state cannot be triggered on the test environment without faking the API response; no ID requested: not used by the current tests |
| Try again button | click | `getByRole('button', { name: 'Try again' })` |  none: not verified, state is unreachable | retries the catalog request; not verified: the state cannot be triggered on the test environment without faking the API response |
| Loading state block | assert visible | `getByTestId('products-loading')` | `locator('[aria-busy="true"]')` | shown while products load; no role and no accessible name; from code; not verified: the state cannot be triggered on the test environment without faking the API response |
| No products found heading | assert visible | `getByRole('heading', { name: 'No products found' })` | `locator('.catalog-state h2')` | shown when the search returns no items; appears after a search with no matches (type any text that no product contains and click Search) |
| Clear filters button | click | `getByRole('button', { name: 'Clear filters' })` | `locator('.catalog-state button')` | resets search and category; sort and direction stay as they are; appears after a search with no matches (type any text that no product contains and click Search) |
| Empty state block | assert visible | `getByTestId('products-empty')` | `locator('.catalog-state')` | no role and no accessible name; not announced to screen readers; resolves to exactly one element after a search with no matches |
| Product Card Label paragraph | assert visible | no reliable option | `locator('.product-card .eyebrow')` | category label, differs per card; the DOM text is lowercase (home), CSS shows it uppercase, no ID requested: not used by the current tests |
| Product link | click | `getByRole('link', { name: 'Comet Mug' })` | CSS `.product-card h2 a` | name is the product name; href is /products/<id>; scope to a card when product names can repeat |
| Price strong | assert visible | `getByRole('listitem').filter({ hasText: '<product name>' }).getByText(/\$\d+\.\d{2}/)` | `locator('.product-card strong')` | price depends on the product; formatted, locale-dependent; shown as $12.99 in the test browser; match with the regex /\$\d+\.\d{2}/, which works for both formats; do not hard-code the amount |
| Add to cart button | click | `getByRole('listitem').filter({ hasText: '<product name>' }).getByRole('button', { name: 'Add to cart' })` | `<product card>.locator('button')` | without a card scope `getByRole('button', { name: 'Add to cart' })` matches one button per product (3); scoped to the card it resolves to exactly one; the button text becomes "Out of stock" when the product is unavailable |
| Product Card listitem | assert visible | `getByRole('list', { name: 'Product results' }).getByRole('listitem').filter({ hasText: '<product name>' })` | CSS `.product-card` | one item per product; no unique accessible name, scope by the product name |
| Product Result list | assert visible | `getByRole('list', { name: 'Product results' })` | `locator('ul.product-list')` | not rendered when the result is empty (the empty state is shown instead) |
| Catalog pagination navigation | assert visible | `getByRole('navigation', { name: 'Catalog pagination' })` | `locator('nav.pagination')` | rendered whenever the results list is shown, also for a single page |
| Next button | click | `getByRole('button', { name: 'Next' })` | `locator('nav.pagination button')` | disabled if only 1 page is displayed; role and name resolve to exactly one element; only the CSS fallback matches both buttons |
| Previous button | click | `getByRole('button', { name: 'Previous' })` | `locator('nav.pagination button')` | disabled if only 1 page is displayed; role and name resolve to exactly one element; only the CSS fallback matches both buttons |
| Added to cart message | assert visible | `<product card>.getByText('Added to cart', { exact: true })` | `locator('.action-confirmation')` | appears next to the button after the product is added; an aria-live="polite" span without a role, so it is found by its text; scope to the card; resolves to exactly one element inside the card |
| Sign in to add items link | assert visible, click | `<product card>.getByRole('link', { name: 'Sign in to add items' })` | `locator('.action-error a')` | shown to a guest next to the button, inside a span with role="alert"; scope to the card; resolves to exactly one element inside the card |

### No reliable option

- Catalog Alert Block (`products-catalog-error`): role="alert" is without name, text is coming from API;
- Loading state (`products-loading`): aria-busy, without Role, without Name;
- Live area sr-only: no status of roles, text is changing; no ID requested: not used by the current tests
- Empty result block (`products-empty`): no role, no name;
- Hint Updating results...: (aria-hidden), available only via text, CSS; no ID requested: not used by the current tests

## CartPage (`/cart`)

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Review your order heading | assert visible | `getByRole('heading', { name: 'Review your order' })` | `locator('#cart-title')` | text is static; shown only when the cart has a product; an empty cart shows the "Your cart is empty" heading instead |
| Cart items list | assert visible | `getByRole('list', { name: 'Cart items' })` | `locator('.cart-list')` | not rendered when the cart is empty (an empty state with the "Browse products" link is shown instead); resolves to exactly one element when the cart holds one product |
| Cart line listitem | assert visible | `getByRole('list', { name: 'Cart items' }).getByRole('listitem').filter({ hasText: '<product name>' })` | `locator('.cart-line')` | one item per product; no accessible name, scope by the product name; resolves to exactly one element when the cart holds one product |
| Product name heading | assert visible | `<cart line>.getByRole('heading', { name: '<product name>' })` | `locator('.cart-line h2')` | level 2 heading inside the cart line; resolves to exactly one element when the cart holds one product |
| Quantity field | assert value, type | `getByRole('spinbutton', { name: 'Quantity for <product name>' })` | `getByLabel('Quantity for <product name>')` | input type=number, min 1, max is the product stock; the name contains the product name, so it is unique per line; resolves to exactly one element when the cart holds one product |
| Line total | assert visible | no reliable option | `<cart line>.locator('strong')` | formatted price, locale-dependent (shown as US$12.99 or $12.99 depending on the browser language); no role, no name; resolves to exactly one element inside the line; test ID `cart-line-total` requested in issue #7 |
| Total amount | assert visible | no reliable option | `locator('.cart-summary strong')` | the label "Total" is a plain span next to the amount; formatted price; resolves to exactly one element; test ID `cart-total` requested in issue #7 |
| Continue to checkout link | click | `getByRole('link', { name: 'Continue to checkout' })` | `locator('a.button[href="/checkout"]')` | a link that looks like a button; resolves to exactly one element when the cart holds one product |
| Update button | click | `<cart line>.getByRole('button', { name: 'Update' })` | `<cart line>.locator('button.button--secondary')` | next to the quantity field; one button per line, so scope to the line |
| Your cart is empty heading | assert visible | `getByRole('heading', { name: 'Your cart is empty' })` |  `locator('h1#cart-title')` | a user who has not added anything |
| Browse products link | click | `getByRole('link', { name: 'Browse products' })` | `locator('a.button[href="/"]')` | also mentioned in the Cart items list row; shown only when the cart is empty |

### No reliable option

- Line total and Total amount: no role, no name; they can be found only by CSS.
- The cart is lost on a full page reload (page.goto('/cart')), open it through the Cart link in the header. 

## CheckoutPage (`/checkout`)

### State 1: not signed in

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Sign in before checkout heading | assert visible | `getByRole('heading', { name: 'Sign in before checkout' })` | `locator('.checkout-page h1')` | shown when a user is not signed in; resolves to exactly one element for a guest |
| Sign in link | click | `getByRole('link', { name: 'Sign in' })` | `locator('a.button[href="/login"]')` | link that looks like a button; resolves to exactly one element for a guest |

### State 2: signed in, order form

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Complete your order heading | assert visible | `getByRole('heading', { name: 'Complete your order' })` | `locator('#checkout-title')` | shown to a signed-in user whether or not the cart has a product; resolves to exactly one element for a signed-in user |
| Email for order updates textbox | type | `getByRole('textbox', { name: 'Email for order updates' })` | `getByLabel('Email for order updates')` | pre-filled with the signed-in user’s email, can be changed; resolves to exactly one element for a signed-in user |
| Place order button | click | `getByRole('button', { name: 'Place order' })` | `locator('form.checkout-form button[type="submit"]')` | enabled; resolves to exactly one element for a signed-in user |
| Email required alert | assert visible | `getByRole('alert').filter({ hasText: 'Email is required.' })`  | `locator('.field-error')` | no accessible name; error shows if Email field is empty; alert is static; to reproduce: clear the Email field and click "Place order"; test ID `checkout-email-error` requested in issue #7 |
| Checkout error block alert | assert visible | `getByRole('alert').filter({ hasText: 'Checkout was not completed.' })` | `locator('.checkout-error')` | The heading text "Checkout was not completed." is static; the server message below it (for example "Authentication is required") comes from the API; to reproduce: sign in and click "Place order" with an empty cart; test ID `checkout-error` requested in issue #7 |

### No reliable option: State 2

- Email and checkout alerts: `role="alert"` without an accessible name; when more than one alert is on the page, role alone cannot tell them apart. Request test IDs for each.
- Server message inside `.checkout-error` (`Authentication is required`): text comes from the API, so no reliable option.

### State 3: order confirmed 

To reach this state: sign in, add a product to the cart, click "Place order".

| Element | Action | Preferred locator | Fallback | Notes |
|---|---|---|---|---|
| Thanks for your order heading | assert visible | `getByRole('heading', { name: 'Thanks for your order' })` | `locator('#confirmation-title')` | shown after a successful checkout; text is static; resolves to exactly one element after an order is placed |
| Order status text | assert visible | `getByText(/Order .+ is pending\./)` | `locator('.checkout-page p')` | the status word comes from the API; the order number is part of the same text; resolves to exactly one element after an order is placed |
| Order number | read text | no reliable option | `locator('.checkout-page p strong')` | no role, no name; the number differs per order, so read it from the page, do not hard-code it; test ID `checkout-order-number` requested in issue #7 |
| View orders link | click | `getByRole('link', { name: 'View orders' })` | `locator('a.button[href="/orders"]')` | a link that looks like a button; resolves to exactly one element after an order is placed |

### No reliable option: State 3

- Order number: no role, no name; found only by CSS.

## Agreements

Rules for requesting test IDs.

Request list for developers: https://github.com/ElenaMartsynkevich/jubilant-adventure/issues/7

- Add a test ID where there is no reliable role and accessible name: alerts, loading and empty-state blocks, and values without a role (totals, order number). 
- Format: `page-element` in kebab-case (for example `login-error`).
- Request format: the page or state, the element, why there is no role and accessible name, and the proposed test ID. 
- Repeated elements get an `-<id>` suffix (for example `cart-line-total-<id>`).