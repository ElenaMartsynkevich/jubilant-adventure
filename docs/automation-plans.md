# Automation plans

## 1. Login with an invalid password
### Preconditions
- State: `registered`; call the function `createUserInState('registered', api)`; 
- Why not `verified`: login checks only email and password, the status of a user is not important for backend
- The browser starts without a session and opens `/login`.

### Data
- The user is created by `buildUser` inside `createUserInState`;
- Incorrect password is taken from `user.password` (for ex., `${user.password}-wrong`);
- `buildUser` creates an email from the random UUID. So every run builds a unique user. 

### Locators
From docs/locator-inventory.md, LoginPage:
- Email field: `getByRole('textbox', { name: 'Email' })`.
- Password field: `getByRole('textbox', { name: 'Password' })`.
- Sign in button: `getByRole('button', { name: 'Sign in' })`.
- Sign in heading: `getByRole('heading', { name: 'Sign in' })`.
- General sign-in error: preferrable `getByTestId(TEST_IDS.login.error)` `(login-error)`, but there is «not in product yet», so the backup `.auth-error`. Role alert can't be used without name.

### Assertions
- Check: the general sign-in error is visible and contains `"Invalid email or password"`.
  Failure message: `Invalid password must show a sign-in error`.
- Check: URL is still `/login`.
  Failure message: `Login must not redirect with a wrong password`.
- Check: heading "Sign in" is visible.
  Failure message: `Login page must still be shown after a failed sign-in`. 

### Cleanup
- The test leaves one `registered` user in the backend; it does not change any other data.
- There is no API endpoint to delete a user, and `/__test/reset` wipes the whole store (it would break parallel tests). The user is removed when the environment is recreated after the run.

### Findings
- `login-error` is marked "not in product yet" in the inventory; it must be added to the request list for development (issue #7).
- The error text comes from the server; the exact value is fixed in Assertions.
- A test-only endpoint for deleting a user is needed; add it to the request list.

## 2. Checkout when not signed in

### Preconditions
- State: no user, a guest session. The test makes no `createUserInState` call, because the scenario starts before any account exists. 
- Browser context starts clean; the test opens /checkout directly.

### Data
- None: no builder is used and nothing is created in the backend. No shared mutable backend data, so parallel runs cannot race.

### Locators
(From docs/locator-inventory.md, CheckoutPage, State 1 and State 2)
- Heading: `getByRole('heading', { name: 'Sign in before checkout' })`.
- Sign in link: `getByRole('link', { name: 'Sign in' })`.
- In order to check that there is no form (from State 2): `getByRole('heading', { name: 'Complete your order' })` and `getByRole('button', { name: 'Place order' })`.
- After redirection from the link (from LoginPage): `getByRole('heading', { name: 'Sign in' })`.

### Assertions
- Check: Heading «Sign in before checkout» visible. 
Failure message: `A guest must be asked to sign in before checkout.`
- Check: The order form is not shown: «Complete your order» heading and «Place order» button not visible. 
Failure message: `The order form must not be shown to a guest.`
- Check: Clicking «Sign in» leads to /login and the «Sign in» heading is visible. 
Failure message: `The Sign in link must lead to the login page.`

### Cleanup
- Nothing is created, nothing to remove; the isolated browser context is discarded by Playwright after the test.

### Findings
- On the page there is Header with navigation (Products, Cart, Checkout, Login) and indicator «Guest session», but there is no such stuff in inventory. We can add ## Header into docs/locator-inventory.md 

## 3. Checkout requires an email for order updates

### Preconditions
- State: verified. Call the function: `createUserInState('verified', api)`.
- Why verified: /checkout page is needed in 2nd state (`«Complete your order»`). Checkout is a purchase flow, so the test uses a fully verified account like a real customer; a registered user may be rejected by the product later. 
- Browser: sign in on /login with the created user's email and password, then open /checkout.

### Data
- A user is created by `buildUser` inside `createUserInState`. `buildUser` creates an email from the random UUID. So every run builds a unique user.
- The email and password for sign-in come from the user returned by createUserInState.
- The "Email for order updates" field is pre-filled with the user's email; the test clears it, so the entered value is empty.
- No shared mutable backend data, so parallel runs cannot race.

### Locators
(From docs/locator-inventory.md: LoginPage and CheckoutPage, State 2.)
- Email field: `getByRole('textbox', { name: 'Email' })`.
- Password field: `getByRole('textbox', { name: 'Password' })`. 
- Sign in button: `getByRole('button', { name: 'Sign in' })`.
- Complete your order heading: `getByRole('heading', { name: 'Complete your order' })`.
- Email for order updates textbox: `getByRole('textbox', { name: 'Email for order updates' })`.
- Place order button: `getByRole('button', { name: 'Place order' })`.
- Email required alert: `getByRole('alert').filter({ hasText: 'Email is required.' })`. Fallback: `locator('.field-error')`.

### Assertions
- Check: After clearing the email field and clicking "Place order", the "Email is required." alert is visible.
  Failure message: `An empty email must show the "Email is required." error.`
- Check: The URL stays /checkout after clicking "Place order".
  Failure message: `Checkout with an empty email must not leave the checkout page.`
- Check: The "Complete your order" heading is still visible.
  Failure message: `The checkout form must stay visible after a validation error.`

### Cleanup
- The test leaves one `verified` user in the backend; it does not change any other data: the order is not created, the cart is not changed.
- There is no API endpoint to delete a user, and `/__test/reset` wipes the whole store (it would break parallel tests). The user is removed when the environment is recreated after the run.
- The isolated browser context is discarded by Playwright after the test.

### Findings
- Alert 'Email is required.' doesn't have an accessible name, it can be found only by its text. We need test ID checkout-email-error (issue #7).
- A test-only endpoint for deleting a user is needed (same request as in plan 1). 

## 4. Add a product to the cart

### Preconditions
- State: verified, `createUserInState('verified', api)`. 
- Why a user and not a guest: a guest cannot add items; the card shows the "Sign in to add items" link instead.
- Why verified: same assumption as in plan 3 (a purchase flow uses a fully verified account); behaviour for a registered user is not checked.
- The cart is empty, because a new user has their own cart.  
- The test does not depend on the results of other tests.
- Browser: sign in on /login with the created user's email and password, then open /.

### Data
- A user is from `buildUser` inside `createUserInState`, unique by UUID in email.
- The product is "Comet Mug" from the seed data (any seeded product would do; one is fixed so the locators and the expected price are exact). The test-data builders in src/test-data cover users only, so the test only reads the product.
- The cart belongs to the created user, so parallel runs do not share it.
- Adding to the cart does not change the stock (12 in stock stays), so runs do not race on stock.

### Locators
(From docs/locator-inventory.md: LoginPage, ProductsPage and CartPage.)
- Email field: `getByRole('textbox', { name: 'Email' })`.
- Password field: `getByRole('textbox', { name: 'Password' })`. 
- Sign in button: `getByRole('button', { name: 'Sign in' })`.
- Product Card listitem: `getByRole('list', { name: 'Product results' }).getByRole('listitem').filter({ hasText: 'Comet Mug' })`. 
- Add to cart button: `getByRole('listitem').filter({ hasText: 'Comet Mug' }).getByRole('button', { name: 'Add to cart' })`. 
- "Added to cart" message on the product card: `getByRole('list', { name: 'Product results' }).getByRole('listitem').filter({ hasText: 'Comet Mug' }).getByText('Added to cart', { exact: true })`. Fallback: `locator('.action-confirmation')`. 
- Cart page: "Review your order" heading: `getByRole('heading', { name: 'Review your order' })`. 
- Cart page: product row for "Comet Mug": `getByRole('list', { name: 'Cart items' }).getByRole('listitem').filter({ hasText: 'Comet Mug' })`. 
- Cart page: "Quantity for Comet Mug" field: `getByRole('spinbutton', { name: 'Quantity for Comet Mug' })`. 
- Cart page: "Total" amount: no reliable option (no role, no name); `locator('.cart-summary strong')`. 
- The test opens the cart by the URL /cart, not by the header link.

### Assertions
- Check: After clicking "Add to cart" on the "Comet Mug" card, the "Added to cart" message is visible on that card.
  Failure message: `Adding a product must show the "Added to cart" confirmation.`
- Check: On /cart, the "Review your order" heading is visible and the cart list contains a row for "Comet Mug".
  Failure message: `The added product must appear in the cart.`
- Check: The "Quantity for Comet Mug" field has the value 1.
  Failure message: `A newly added product must have quantity 1 in the cart.`
- Check: The "Total" amount is "US$12.99", the price of one Comet Mug.
  Failure message: `The cart total must equal the price of one Comet Mug.`

### Cleanup
- The test leaves one `verified` user and one line in that user's cart (Comet Mug, quantity 1). No order is created and the product stock is not changed.
- There is no API endpoint to delete a user, and `/__test/reset` wipes the whole store (it would break parallel tests). The user is removed when the environment is recreated after the run. The cart belongs to this user, so it is removed with the user.
- The isolated browser context is discarded by Playwright after the test.

### Findings
- CartPage is added into inventory: "Review your order heading", "Cart items list", "Cart line listitem", "Product name heading", "Quantity field", "Line total", "Total amount", "Continue to checkout link". Also "Added to cart" and "Sign in to add items" into ProductsPage. 
- Added to cart doesn't have role, can be found only by its text. Request to have test ID: for example, products-added-message. 
- "Total" amount and the line total don't have role and name, can be found only by CSS (.cart-summary strong). Request to have test ID: cart-total.
- A test-only endpoint for deleting a user is needed (same request as in plan 1).

## 5. Checkout places an order for a signed-in user

### Preconditions
- State: verified, `createUserInState('verified', api)`. Balance is not needed: the word "balance" appears only in the user-account code, not in orders (an assumption from file names).  
- Cart: before the browser opens, one Orbit Notebook is put into the cart through the API: `api.withToken(created.token).addCartItem(fixtureIds.notebook, 1)`. Reason: adding through the interface is checked by plan 4; here the cart is only preparation.
- Browser: sign in on /login with the created user's email and password, then open /checkout.

### Data
- A user is from `buildUser` inside `createUserInState`, unique by UUID in email.
- The product is "Orbit Notebook" (`fixtureIds.notebook`), quantity 1, added to the cart through the API.
- "Email for order updates" field: email is prefilled, test does not change it. 
- Shared mutable data: the product stock: During manual checking 1 order reduced the stock of Comet Mug from 12 to 11. So, there are the following conclusions: 
 - The test does not check the exact stock value, because parallel runs can change it.
 - On one environment the stock of Orbit Notebook (20) is enough for about 20 orders; after that an order will be declined.
- The order number is assigned by the backend. In the manual check the first order got the number `00000000-0000-4000-8000-000000000001`. Every run gets its own number, so the test reads it from the page and does not store it in advance.

### Locators
(From docs/locator-inventory.md: LoginPage and CheckoutPage, State 2 and State 3.)
- Email field: `getByRole('textbox', { name: 'Email' })`.
- Password field: `getByRole('textbox', { name: 'Password' })`. 
- Sign in button: `getByRole('button', { name: 'Sign in' })`.
- Complete your order heading: `getByRole('heading', { name: 'Complete your order' })`. 
- Place order button: `getByRole('button', { name: 'Place order' })`. 
- Thanks for your order heading: `getByRole('heading', { name: 'Thanks for your order' })`. 
- Order status text: `getByText(/Order .+ is pending\./)`.  
- Order number: no reliable option, `locator('.checkout-page p strong')`. 

### Assertions
- Check: After clicking "Place order", the "Thanks for your order" heading is visible.
  Failure message: `A signed-in user with a filled cart must be able to place an order.`
- Check: The confirmation text shows an order number and the status "pending".
  Failure message: `The confirmation must show the order number and the status "pending".`
- Check: `api.withToken(created.token).getOrder(<order number read from the page>)` returns status 200 and the order status "pending".
  Failure message: `The order shown on the confirmation page must exist in the backend.`

### Cleanup
- The test leaves one `verified` user and one order of this user with the status `pending`. The stock of Orbit Notebook is reduced by 1.
- There is no API endpoint to delete a user and order, and `/__test/reset` wipes the whole store (it would break parallel tests). Nobody removes this data; it is gone only when the environment is recreated.
- The test uses common stock. Unlike plans 3 and 4, this test consumes the shared stock irreversibly; the stock is not restored.
- The isolated browser context is discarded by Playwright after the test.

### Findings
- State 3 (order confirmed) is added to the inventory: heading, status text, order number and the "View orders" link.
- The order number has no role and no name, so it is found only by CSS (`.checkout-page p strong`). Request the test ID `checkout-order-number` (proposed name) in issue #7. 
- The stock is shared and limited: every run uses one item of Orbit Notebook (20 in total), after that an order is rejected. A test-only way to create a product with its own stock, or to restock, is needed.
- Observed during manual testing: after the backend was restarted, the interface still shows "Signed in", but the API answers "Authentication is required". The cause is not confirmed.
- A test-only endpoint for deleting a user and their orders is needed (same request as in plan 1).