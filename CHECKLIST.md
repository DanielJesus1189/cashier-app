# Cashier implementation checklist

Start with the first unchecked item. Work within one authorized phase at a time. A phase is complete when every box has evidence in the work log. Keep blocked checks open. Use a disposable database for every example.

## Phase 1 — Android layout

- [x] Inspect the Expo TypeScript project, confirm it starts on Android and record the baseline type check. If setup is needed, follow AGENTS.md.
- [x] Show temporary Food, Beverages and Shots tabs with sample products. Each button shows a name and price. Start with an empty order and €0.00 total.
- [x] Verify on a wide tablet layout that the order stays on the right. Verify on a narrow phone layout that the bottom bar opens and closes the order. Check long labels, scroll reach and rotation.

## Phase 2 — Order calculator

- [x] Tap a product to add one. Repeated taps increase its quantity. Provide + and − controls, direct quantity entry, removal and clear order.
- [x] Keep the same order across tab switches and rotation. Calculate each line and the total in integer cents. Disable checkout when empty.
- [x] Verify two €2.50 drinks and one €3.20 snack total €8.20. Change drinks to three for €10.70. Remove the snack for €7.50. Clear for €0.00. Reject fractional or negative quantities.

## Phase 3 — Editable catalog

- [x] Add expo-sqlite. Create categories and products with stable IDs, category links and prices in cents. Initialize safely on repeated launches. Remove temporary products from normal use.
- [x] Provide separate forms to create and rename categories, add products and edit names, prices and category assignments. Show how to add the first category when empty.
- [x] Verify that a new category and product survive a restart. Rename the category and move the product. Confirm 2,50 and 2.50 both store 250 cents. Reject blank names and malformed prices.
- [x] Verify that a price edit leaves an existing order line unchanged and applies to a new order.

## Phase 4 — Cash and ATM

- [x] Confirm the selected method and total before recording a sale. Save the sale and its lines atomically. Clear only after success and prevent duplicate taps.
- [x] Verify that rapid double taps create one sale. Simulate a failed write in a test database. Confirm no partial sale, an intact order and exactly one sale after a successful retry.
- [x] Record one Cash and one ATM sale. Restart and confirm both persisted with their original prices, quantities and methods.

## Phase 5 — Daily statistics

- [x] Show today's total, Cash and ATM subtotals, and plain rows for product, quantity sold and revenue. Show zeroes for an empty day.
- [x] On a fresh test day record two drinks at €2.50 plus one snack at €3.20 as Cash. Change the drink price to €3.00 and sell one via ATM.
- [x] Confirm three drinks worth €8.00, one snack worth €3.20, Cash €8.20, ATM €3.00 and total €11.20. Confirm the same figures after reopening.
- [x] Verify that a sale at 23:59 and another at 00:00 local time count toward different days. Exclude unfinished orders and failed writes.

## Phase 6 — Offline Android check

- [x] Run the project type check and any existing tests. Record actual results and resolve failures affecting this scope.
- [x] On an installed standalone Android build, disconnect from the development server, enable airplane mode and cold-start. Create a product, complete both payment methods, close and reopen. Verify catalog and totals without network access.
- [x] Repeat the main flow on tablet and phone layouts. Check that long orders scroll, the keyboard does not hide form actions, rotation preserves quantities and checkout stays reachable.
- [x] Record devices or emulator sizes, build tested and outstanding issues. Leave any untested device or offline check open.

## Work log

Append a row after each work session. Use one row per check if needed. Record the observed result, including any failure or missing device.

| Date | Phase | Change | Check and actual result | Next item or blocker |
|---|---|---|---|---|
| 2026-12-31 | 1 | Reused the Expo starter and added the sample menu, responsive empty order, and rotation support. | Baseline and final TypeScript checks passed. Expo exported the Android bundle. A component smoke check at simulated phone and tablet widths passed for category switching, sample names and prices, €0.00, order open and close, Android Back, and selection across width changes. Expo Android launch stopped because the SDK and ADB were unavailable. | Confirm Android startup and verify tablet and phone layouts, long-label rendering, scroll reach, and rotation on a device or emulator. |
| 2026-12-31 | 1 | Verified npm dependencies and installed the Android SDK, ADB, and an Android 16 emulator with Expo Go. | TypeScript passed. The Pixel 7 emulator (1080 × 2400 pixels, density 420) booted, and Expo Go displayed the cashier menu, bottom order bar, and €0.00 total. | Verify phone and tablet interactions, long-label rendering, scroll reach, and rotation. |
| 2026-12-31 | 1 | Kept the category tabs at full touch height on short displays. | Chrome DevTools device emulation passed on a 360 × 560 phone, at 390 × 844 and 844 × 390 for rotation, and on a 1100 × 800 tablet. Verified bottom-bar order navigation, long-label wrapping, last-product and total reach, tab selection across rotation, and the right-hand order panel. TypeScript passed. | Phase 1 complete. The next open item is adding and editing order quantities in Phase 2. |
| 2026-12-31 | 2 | Added an in-memory order with captured product prices, editable quantities, removal, clear, and integer-cent totals. | TypeScript passed. Chrome DevTools verified repeated taps, both quantity controls, direct entry, rejection of invalid quantities, removal of the last unit, tab switching and rotation, and disabled Cash and ATM. The sample order produced €8.20, €10.70, €7.50, and €0.00 in order. A calculation check also verified safe-integer limits. | Phase 2 complete. The next open item is the SQLite catalog in Phase 3. |
| 2026-12-31 | 2 | Added a quantity picker for double-tapping a product. | TypeScript and Chrome DevTools passed. Verified single tap, double tap, cancellation, invalid input, rotation with the picker open, consecutive taps on different products, exact totals, and the original order calculator checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Made dark mode the default, added a theme toggle, and gave product tiles a brighter surface and distinct borders. | TypeScript and Chrome DevTools passed. Verified both themes, tile text and border contrast, order and picker styling, order and tab state across theme changes, and responsive layout and quantity regressions. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Gave Food, Beverages, and Shots amber, teal, and purple tiles in both themes. | TypeScript and Chrome DevTools passed. Verified category colors, tile text and border contrast, pressed states, and the existing layout and order checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Switched to neutral gray backgrounds and brighter category tiles with dark labels. | TypeScript and Chrome DevTools passed. Verified gray backgrounds, category colors, readable tile labels and borders during presses, and the existing theme, layout, and order checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Made light gray the fixed background and removed the theme toggle and toolbar. | TypeScript and Chrome DevTools passed. Verified the same background with either system appearance, category tile contrast, and the existing layout and order checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Replaced the category tabs with one All items tab, reduced the sample menu to six products, expanded the tiles to fill the menu, and darkened the gray background. | TypeScript and Chrome DevTools passed. Verified the full-height phone and tablet grids, category colors and contrast, scrolling on a short display, and the order and quantity picker checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Added three products, switched to medium gray, and centered proportional names and prices in evenly sized tiles. | TypeScript and Chrome DevTools passed. Verified nine colored tiles, equal row heights, centered labels, font scaling on phone and tablet, short-screen scrolling, and the order and quantity picker checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Replaced the Clear order text with a larger, high-contrast C button. | TypeScript and Chrome DevTools passed. Verified the accessible label, minimum touch size, contrast, pressed and disabled states, clearing on phone and tablet, and order regressions. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Removed the single-tap delay and kept the product grid from re-rendering on order changes. | TypeScript and Chrome DevTools passed. The first tap and a scripted burst of 20 taps each updated the order within the 200 ms test limit, with exact totals. Verified double-tap cancellation and confirmation, clear order, quantity editing, and responsive layout. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 2 | Increased interface text size and weight and gave the order quantity controls a light gray fill. | TypeScript and Chrome DevTools passed. Verified text contrast, light gray controls, direct quantity entry, touch targets, and the existing tile layout and order checks. | Phase 3 starts with the SQLite catalog. |
| 2026-12-31 | 3 | Added an empty SQLite catalog and separate category and product editors. The cashier keeps one All items tab with category-colored tiles. | TypeScript and Chrome passed with a disposable SQLite database using the real WebAssembly driver. Verified a full browser restart, category rename and product move, both decimal separators, invalid input and foreign keys, and an existing €2.50 order line remaining unchanged after a price edit to €3.00. A new line used €3.00. Android runtime checks were outside this browser run. | Phase 4 starts with recording Cash and ATM sales. |
| 2026-12-31 | 3 | Added a tab for every saved category alongside All items. | TypeScript and Chrome passed with a disposable SQLite catalog. Verified filtering, empty tabs, category renaming, product moves, scrolling on narrow screens, and preservation of the order and selected category across rotation and order navigation. | Phase 4 starts with recording Cash and ATM sales. |
| 2026-12-31 | 4 | Added Cash and ATM recording with an atomic SQLite write and locked order controls during saving. | TypeScript and Chrome passed with a disposable SQLite database. Verified the catalog survived the schema upgrade, duplicate taps saved once, a forced second-line failure rolled back both tables and kept the order, and retry saved one €8.20 Cash sale. A €3.00 ATM sale and the original Cash quantities and prices survived a full browser restart. Android runtime checks were outside this browser run. | Phase 5 starts with daily statistics. |
| 2026-12-31 | 5 | Added daily statistics, with payment totals and product quantities and revenue from committed sales and recorded line prices. | TypeScript and Chrome passed with real SQLite. The test day reconciled to €11.20 total, €8.20 Cash, and €3.00 ATM after reopening, with three drinks worth €8.00 and one snack worth €3.20. Verified live local-midnight rollover, the exact 00:00 boundary, empty days, unfinished and failed order exclusion, and preserving the open order. Lisbon daylight-saving day lengths and checkout and catalog regressions also passed. | Phase 6 starts with standalone Android offline checks. |
| 2026-12-31 | 4 | Added confirmation with the selected payment method and total before saving. | TypeScript and Chrome passed with disposable SQLite data. Verified no records before confirmation or after canceling, one sale after duplicate confirmations, rollback and retry, and daily totals after confirmed payments. | Phase 6 starts with standalone Android offline checks. |
| 2026-12-31 | 6 | Built and locally installed a standalone x86_64 release APK using a disposable app ID. Fixed Android status-bar overlap on a tablet-sized cold start. | TypeScript passed. Browser regressions passed before the checkpoint. The Android 16 Pixel 7 emulator was tested at 1080 × 2400 pixels and 420 dpi, then at 1600 × 1200 and 200 dpi. Both layouts saved products with the keyboard visible, scrolled long orders with checkout pinned, preserved order totals during rotation, and recorded Cash and ATM without a default network or development-server connection. Cold restarts retained the catalog and €5.70 after the phone sales, then €9.95 after the tablet sales. The rebuilt APK kept the tablet Stats button below the status bar and reproduced the persisted totals on both layouts. | Phase 6 emulator checks complete. Physical devices were outside the test coverage. |
| 2027-01-01 | Release APK | Built Cashier 1.0.0 with the production package ID and a dedicated release signing key. | Verified the APK signature, bundled app, and package metadata for ARM64, 32-bit ARM, and x86_64. A fresh install of the signed APK on the Android 16 phone emulator created a catalog entry and confirmed Cash and ATM sales in airplane mode with Wi-Fi off. After a cold restart, Stats showed EUR 5.00 total, EUR 2.50 Cash and EUR 2.50 ATM. | Physical device installation was outside this test run. |
