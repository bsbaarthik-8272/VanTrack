# Categories Screen

**Ticket:** FE-021 — Categories Screen

## Data source and backend limitations

Categories are a frontend-owned taxonomy because the verified backend exposes transaction endpoints only; it has no category resource or CRUD endpoints. `useCategoriesQuery` reuses `transactionsApi.getTransactions` and the existing TanStack Query transaction cache key. It does not introduce a second API client, Redux state, or fabricated financial values.

Each category has an explicit `EXPENSE` or `INCOME` mapping in `src/features/categories/constants/categoryTaxonomy.ts`. Transaction category strings are normalized against the taxonomy and aliases. Unknown transaction categories remain visible with a safe fallback.

Counts and amounts are all-time client-derived aggregates: transaction count, absolute amount total, and frequent ranking by count descending, latest use, then name. Amounts use profile currency with INR fallback.

No supported category creation, edit, or detail flow exists. Rows therefore have no fabricated destination. The add button is visually present but explicitly unavailable until a product flow and backend contract are provided.

## Components and navigation

`CategoriesScreen` reuses `AppScreen`, `AppHeader`, `AppCard`, `AppText`, shared theme, loading/error/empty states, Profile currency, and the existing Profile bottom-tab container. It adds `CategoryTypeFilter`, `FrequentlyUsedSection`, `AllCategoriesSection`, `CategoryRow`, `CategoryIconTile`, `AddCategoryButton`, taxonomy, aggregation utilities, and a transaction-backed query hook.

`ProfileNavigator` nests Categories under the Profile tab. Profile → Manage Categories opens Categories; the header back action returns to Profile. Categories is not a separate bottom-tab item.

All, Expense, and Income filter both sections. Frequently Used includes only active categories and All Categories omits those entries to avoid duplicates. Pull-to-refresh reuses the transaction refetch path. Loading, empty, and request errors reuse shared feedback components.

The header back control, chevrons, and add control use SVG paths rather than Android vector-font glyphs. Existing category SVG assets are reused where available; remaining categories use consistent fallback icons.

## Tests and QA

Focused coverage includes aggregation, query mapping, filters, row rendering, empty states, navigation, loading/error/retry, and the unavailable add action. The focused suite passed with 11 suites and 30 tests. Scoped Categories and related modified files pass Prettier. Repository-wide Prettier reports existing issues outside FE-021; a conclusive full Jest run is required before merge.

Physical Android QA verified Profile entry, back navigation, filters, transaction-derived metrics, frequent/full lists, scrolling, safe-area spacing, bottom-tab visibility, FAB placement, and the final back arrow, chevrons, fallback icons, and plus control.

The supplied Figma measurements were used for the header, 52px segmented filter, 86px frequent rows, 82px category rows, 54px icon tiles, radii, shadows, and 64px floating button.

## Deferred work

- Add backend category CRUD and approved add/edit/detail routes.
- Provide server-side aggregates and period/currency metadata when needed.
- Complete a conclusive full Jest run and resolve or formally waive the repository-wide Prettier baseline before merge.
