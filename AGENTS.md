# Android cashier

Read PHASES.md and CHECKLIST.md beside this file at the start of every task. Treat “Implement phase N” as a complete request. Use the matching section in PHASES.md for scope and CHECKLIST.md for verification and progress. Follow its stop condition without asking the user to repeat the phase brief. Use the cashier-phase skill if available. These rules also work on their own.

## Working agreement

- Answer questions and review requests without editing files. Implement only when asked. For “implement the next phase”, take the first phase with an open box. For a named phase, check prerequisites first. Keep unrelated work intact.
- Before editing, state the phase, scope and how you will verify it. Work through one phase per request unless the user names a range. Stop after the requested work.
- Check existing code before adding anything. Reuse the current Expo project. If the folder contains only instructions, initialize a blank TypeScript Expo app in a separate empty directory when setup is authorized. Merge without overwriting existing files or instructions.
- Update CHECKLIST.md after implementation or authorized testing. Mark only items supported by evidence. Append a short dated entry with the phase, changes, checks, actual results and next open item. Leave unrun tests unchecked. Reopen regressions. Never reset the checklist.
- Use disposable test data. Never erase real sales, reset a user's database, publish, or distribute a build without explicit permission.

## Git workflow and standalone commit requests

- Treat a standalone request such as `commit`, `commit changes`, or `commit and push` as explicit authorization to commit and push the current intended project changes using the same Smart Commit workflow below. Inspect status, branch, remote, and diff; verify the changes and relevant checklist criteria; group related changes into logical Conventional Commits; then push to the configured remote on the current branch. Do not add co-author trailers or AI attribution. If there are no new changes, push existing unpushed commits if any; otherwise report that the branch is synchronized. Apply all staging, verification, and blocker rules below. Stop after reporting the commit hashes and push result; do not start or advance a phase. Do not ask for redundant confirmation.
- When the user requests the next phase (including an explicit phase number), checkpoint the previous phase before making any changes for the new phase. Inspect `git status`, the current branch, the remote and the pending diff first.
- Verify the previous phase against CHECKLIST.md. Commit its intended, verified changes and push to the configured remote on the current branch. If the work is already committed, push any unpushed commits; if everything is already synchronized, do not create an empty commit. For Phase 1, no previous-phase checkpoint is required.
- Use Smart Commits: inspect the actual diff, group related changes into logical commits, and write concise, descriptive Conventional Commit messages such as `feat(cashier): add responsive cashier layout` or `fix(sales): preserve order on failed checkout`. Do not invent issue IDs or use issue-tracker commands unless explicitly requested.
- Never add `Co-authored-by` trailers, AI attribution, generated-by signatures or agent credits to commit messages. Preserve the configured Git author identity and do not impersonate another author.
- Stage only intended project changes. Respect .gitignore; never force-add ignored agent files, credentials, local databases or unrelated user work. Do not amend existing commits, rewrite history or force-push.
- If verification fails, the remote or upstream is missing, authentication fails, unrelated changes cannot be safely separated, or the push is rejected, report the blocker and stop before implementing the next phase. Do not silently skip the checkpoint.
- After a successful push (or confirmation that the branch is already synchronized), implement only the requested phase. Leave its changes ready for the next phase checkpoint unless the user explicitly requests an immediate commit and push.

## Scope

Build an offline calculator and daily sales log for one cashier on one Android tablet or phone. Keep one current order. Record Cash or ATM after the cashier receives payment externally. Do not process payments or print receipts.

Use Expo, React Native, TypeScript, built-in React state and StyleSheet. Add expo-sqlite when persistence starts. Avoid additional packages, servers, accounts, sync, inventory, charts and unrequested features.

Keep App.tsx small. Create src/features/cashier, src/features/catalog, src/features/statistics and src/database as needed. Keep components with their screen. Extract shared types or helpers only when reused. Avoid empty scaffolding.

## Interface

Open directly on the cashier. Use Android's system font, a plain light surface, dark labels, thin dividers and one accent for selection or the primary action. Use simple rectangular buttons, consistent spacing and visible pressed, selected and disabled states. Give touch controls at least 48 × 48 logical pixels. Label controls in words. Reserve the largest type for the total.

On a wide display, show category tabs above a product grid on the left. Keep the order on the right. Align amounts to the right. Let long lists scroll independently while total and checkout stay reachable. On a narrow display, keep a bottom bar with item count and total. Tap it to open the order and return without losing selections. Use available width so rotation works.

Keep product buttons consistent in size with name and price. Keep Cash and ATM in predictable positions. Show product editing outside the sales grid. Use plain rows for statistics. Avoid gradients, floating cards, oversized headings, decorative icons, shadows, badges, welcome screens and filler copy.

## Data rules

- Defaults are euros, European Portuguese labels and the device's local calendar day. Use integer cents from input through storage. Accept a comma or point as the decimal separator. Reject invalid prices and nonpositive quantities. Removing the last unit removes the line.
- Use stable product IDs. Keep the name and unit price captured when a line is added. Catalog edits apply to later orders. Preserve historical sales even if a product changes.
- Store each sale's timestamp, method, total and lines in one SQLite transaction. Each line stores product ID, name, unit cents and quantity. Prevent double submission. Clear the order only after commit. On failure retain it and offer retry.
- Derive daily figures from committed sales. Filter from local midnight inclusive to the next local midnight exclusive. Aggregate by product ID using the recorded line prices. Cash plus ATM must equal daily revenue.

## Model and reasoning effort

Use GPT-6.2 Sol as the default coding model, when available. Use Agent mode for implementation requests. Recommended reasoning effort by phase:

| Phase | Effort |
| --- | --- |
| 1 — Responsive interface | Medium |
| 2 — Order management and calculations | Medium |
| 3 — Editable products and SQLite | High |
| 4 — Cash and ATM checkout | High |
| 5 — Sales statistics | Medium |
| 6 — Offline testing and reliability | High |

Reserve High effort for database integrity, monetary calculations, atomic transactions and difficult debugging. If GPT-6.3 Astra is available, consider it for complex debugging or final code reviews. Extra High is not needed by default.

These are recommendations for the user's model selector, not a requirement to change models automatically. If the recommended model or effort is unavailable, continue with the selected configuration and mention the limitation if relevant. Do not block implementation solely because of model availability.

A short request such as `Implement phase 1` is sufficient. The user may start a fresh agent session for each phase; use the project Markdown files to recover context rather than relying on previous conversations.
