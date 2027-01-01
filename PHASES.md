# Cashier implementation phases

“Implement phase 1” authorizes the work in Phase 1 only. Apply the same rule to any numbered phase, regardless of capitalization. “Implement the next phase” selects the first phase with unchecked items in CHECKLIST.md.

Read AGENTS.md for design and data rules. Match the requested heading below to the same heading in CHECKLIST.md. Inspect current work and resume missing pieces. If the phase is complete, report its status without advancing. If a necessary earlier capability is missing, identify the blocker without implementing another phase.

For every phase, run the matching checklist checks and any relevant existing tests. Update only CHECKLIST.md for progress. Record actual results, including checks that could not run. Summarize changes and outstanding checks, then stop. Leave this specification unchanged unless the user requests a scope change.

## Phase 1 — Android layout

**Goal** — Open the app and browse a sample menu on Android.

1. Reuse the current Expo TypeScript app. If no app exists, this phase includes initializing the blank TypeScript project as described in AGENTS.md. Keep the existing instructions. Record a baseline type check.
2. Render the cashier directly from App.tsx. Keep sample categories and products in memory. Include a €2.50 drink, a €3.20 snack and a shot. Use stable IDs and integer cents.
3. Make the Food, Beverages and Shots tabs switch the visible products. Display each name and price. Keep the order empty with a €0.00 total. Product selection belongs to Phase 2.
4. Use the plain styling in AGENTS.md. On wide screens, place the menu on the left and order on the right. On narrow screens, open and close the order from the bottom total bar. Preserve the active tab during rotation.

**Stop after** verifying the layout checks. Leave out order logic, storage, payment and reporting.

## Phase 2 — Order calculator

**Requires** the browsable menu from Phase 1.

1. Keep one order in React state above the responsive layout. Match lines by product ID. Capture the name and unit cents on first tap.
2. Support repeated taps, increment, decrement, direct positive whole-number entry, remove and clear. Decrementing one removes the line. Reject invalid edits without losing the previous quantity.
3. Derive line amounts, total units and order total from the lines. Keep them visible when switching categories or opening the order. Leave payment controls disabled until Phase 4.

**Stop after** the quantity and arithmetic checks pass or outstanding checks are recorded. Keep the order in memory.

## Phase 3 — Editable catalog

**Requires** product selection and working order lines.

1. Add expo-sqlite and initialize local categories and products on launch. Link products to categories by ID. Preserve records on subsequent launches.
2. Replace the sample menu with saved data. Make the first category and product easy to create from an empty catalog.
3. Provide a separate editing view for category names and product name, price and category. Validate input, save changes and refresh the menu. Preserve active order lines at their captured prices.

**Stop after** catalog editing and restart checks. Use clear order to test a new price before checkout exists.

## Phase 4 — Cash and ATM

**Requires** the local database and order calculator.

1. Add sales and sale lines without resetting the catalog. Store the fields specified in AGENTS.md.
2. Enable Cash and ATM for nonempty orders. After payment is received externally, the cashier selects the method and confirms the amount before saving. Lock both controls immediately on confirmation.
3. Commit sale and lines together. Clear the order only on success. On failure roll back, retain the order, show the error and allow retry.

**Stop after** checking duplicate taps, rollback, retry and persistence using disposable data. Inspect stored records directly if needed.

## Phase 5 — Daily statistics

**Requires** saved sales with line prices and payment methods.

1. Add a plain daily view with total revenue, Cash, ATM and a row per product showing units and revenue. Keep the active order intact when returning to the cashier.
2. Sum each sale once for payment totals. Separately group lines by product ID and sum quantity times recorded unit cents. Never recompute old sales from current menu prices.
3. Refresh on opening the view and when the local date changes. Show zero totals on an empty day.

**Stop after** reconciling the two-sale example and midnight boundary in CHECKLIST.md.

## Phase 6 — Offline Android check

**Requires** the completed cashier, catalog, checkout and statistics flows.

1. Run type checks and existing tests. Use an installed standalone Android build with disposable data. If unavailable, record the missing build or device and complete the checks you can.
2. Run the offline cold-start and restart sequence in CHECKLIST.md. Exercise both phone and tablet layouts. Record device sizes and observed results.
3. Fix defects within the agreed scope and repeat affected checks. Leave unverified items open. Do not publish or distribute a build.

**Stop after** reporting the verified flows, remaining issues and device coverage.

## Phase 7 — Order History and Soft Deletion

**Requires** completed sales with stored line items, daily statistics, and the standalone Android checks from Phase 6.

1. Add a **History** navigation tab for completed orders. Group orders by their original local sale date. Make each day collapsible and sort days and their orders from newest to oldest.
2. Show each order’s identifier, sale time, payment method and total. Let the cashier expand an order to see its purchased items, quantities and recorded unit prices.
3. Give each active order a **Delete** button and use a native confirmation dialog before making any change. Migrate the existing SQLite `sales` table to add a nullable `deleted_at` field. Existing sales remain active. On confirmation, set `deleted_at` and preserve the original sale and all associated line items.
4. Move deleted orders to a separate collapsible **Deleted Orders** section. Use the same collapsible day groups, sort order and order details as in active history, based on the original sale date.
5. After a successful deletion, refresh history and statistics. Exclude deleted orders and their lines from all statistics and revenue calculations. Keep deleted orders in **Deleted Orders** after an app restart.
6. Follow the existing compact design using native React Native components and the existing dependencies. Support phones and tablets and keep all functionality offline. Permanent deletion and restoration are outside this phase.

**Stop after** verifying the migration, history, deletion, statistics and offline restart checks in CHECKLIST.md using disposable data.
