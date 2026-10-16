# VanTrack Analytics Screen (FE-019)

## Scope

The Analytics tab presents backend-sourced financial summaries, category spending, a current-month income/expense trend, and weekly activity. It is implemented in `src/features/analytics` and is registered in the existing bottom-tab navigator.

## Verified API contract

All requests use the shared, authentication-aware `apiClient`; no feature-specific Axios instance was added.

| Endpoint                              | Response used by the app                                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/analytics/daily`         | `totalIncome`, `totalExpense`, `savings`, `transactionCount`                                                                |
| `GET /api/v1/analytics/weekly`        | `totalIncome`, `totalExpense`, `savings`, `transactionCount`                                                                |
| `GET /api/v1/analytics/monthly`       | `totalIncome`, `totalExpense`, `savings`, `transactionCount`                                                                |
| `GET /api/v1/analytics/categories`    | `categories[]` (`category`, `totalExpense`, `percentage`), `highestSpendingCategory`, `highestExpense`                      |
| `GET /api/v1/analytics/monthly-trend` | `dailyTrends[]` (`date`, `income`, `expense`, `savings`, `transactionCount`), `totalIncome`, `totalExpense`, `totalSavings` |

The backend only supports daily, weekly, and monthly summaries. The period selector intentionally has no yearly option. The app does not calculate comparison percentages, top-spending days, or insights because those fields are not part of the verified contract.

## Data and query design

`analyticsApi.ts` exposes `getAnalyticsSummary`, `getCategoryAnalytics`, and `getMonthlyTrend`. TanStack Query hooks are:

- `useAnalyticsSummaryQuery(period)`
- `useCategoryAnalyticsQuery()`
- `useMonthlyTrendQuery()`

Feature query keys live in `ANALYTICS_QUERY_KEYS`:

- `['analytics', 'summary', period]`
- `['analytics', 'categories']`
- `['analytics', 'monthly-trend']`

Creating, updating, or deleting a transaction invalidates `['analytics']`, so Analytics refreshes after financial data changes.

## UI mapping and reuse

`AnalyticsScreen` coordinates the three queries and pull-to-refresh. It reuses `TransactionsHeader`, `AppText`, `AppLoader`, `AppEmptyState`, `AppErrorState`, the shared theme, and shared error mapping.

| Screen area                 | Component                 | Data source                                                 |
| --------------------------- | ------------------------- | ----------------------------------------------------------- |
| Daily/weekly/monthly filter | `AnalyticsPeriodSelector` | selected summary endpoint                                   |
| Overview cards              | `AnalyticsSummaryCards`   | summary response                                            |
| Income vs expense chart     | `IncomeExpenseTrendCard`  | `dailyTrends[].income` and `dailyTrends[].expense`          |
| Category spending donut     | `CategorySpendingCard`    | all `categories[]` entries                                  |
| Category list               | `CategorySpendingCard`    | top four categories by `totalExpense`; backend `percentage` |
| Weekly activity             | `WeeklyActivityCard`      | `dailyTrends[].transactionCount`, aggregated by weekday     |

The category donut includes every positive category. The adjacent detail list is intentionally limited to the four largest categories for readability, and uses the same unique colour assignment as the donut.

`react-native-gifted-charts` renders the line chart. `react-native-pie-chart` renders the category donut. `react-native-linear-gradient` was added because it is a runtime dependency required by the installed Gifted Charts version.

## Navigation and state handling

The existing `TAB_ROUTES.ANALYTICS` bottom-tab route now renders `AnalyticsScreen`; the route name, tab styling, authentication flow, and other tabs are unchanged.

The screen handles:

- initial summary loading with `AppLoader`;
- summary empty data with `AppEmptyState`;
- main-query failures with `AppErrorState` and retry;
- independent category and trend loading/error states, so a failing section does not hide successful sections;
- pull-to-refresh for all three queries.

## Testing

Automated checks completed during implementation:

```text
npm run typecheck
npx jest src/features/analytics --runInBand
npx jest --runInBand
npx jest src/features/reports/screens --runInBand
git diff --check
```

Recorded results:

- TypeScript validation passed.
- Analytics-focused tests passed: 3 suites, 11 tests.
- Full Jest run supplied during implementation passed: 65 suites, 590 tests.
- Reports focused tests passed after its header-layout adjustment: 2 suites, 23 tests.
- The full Jest process reported pre-existing `act(...)` console warnings in the Edit Transaction test and an open-handle notice after completion; neither failed a test.

## Android QA and known limitations

Physical Android and live-backend verification are **not yet recorded as complete**. This workspace does not include the Spring Boot backend, and no usable connected Android device/emulator was available to this session. Therefore tasks requiring live requests, device dimensions, runtime layout inspection, and final Figma comparison must be completed by a developer with the configured backend and device.

Recommended final device verification:

1. Start the Spring Boot backend and confirm the development API base URL is reachable.
2. Launch Android, authenticate, and open the Analytics tab.
3. Verify all five contract endpoints, switching daily/weekly/monthly summaries.
4. Check empty, offline/error, retry, pull-to-refresh, tab-return, long-category, and light/dark-theme behavior.
5. Compare spacing, typography, colours, and chart proportions with the supplied Figma Analytics frame.
