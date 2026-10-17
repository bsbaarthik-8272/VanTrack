# Profile Screen

**Ticket:** FE-020 — Profile Screen

## Data and query behavior

The Profile screen uses the existing shared Axios client and the authenticated profile endpoint:

```text
GET /api/v1/auth/profile
```

`useProfile` owns the profile query. Its cache key includes the authenticated user ID, so a profile cached for one account cannot be shown after an account change. The query is disabled when there is no authenticated user.

The screen reads these supported profile fields:

- `id`
- `name`
- `email`
- `currency`
- `timezone`
- `monthlyBudget`
- `notificationsEnabled`
- `createdAt`

Name and email have safe display fallbacks. No example name, email, or financial figure is used in production UI.

Financial Overview composes the existing Profile and Dashboard queries. Monthly Budget comes from `profile.monthlyBudget`; Spent comes from the existing Dashboard `monthlyExpense` metric; Remaining is calculated only when both values are finite. Currency formatting uses the shared `formatCurrency` helper and the profile currency, with INR as its fallback.

The current Dashboard API does not expose an explicit reporting-period or currency metadata field. The Profile screen follows Dashboard's existing monthly metric and currency convention, rather than making a second Analytics request.

## Components and reuse

`ProfileScreen` uses the shared `AppScreen`, theme, error handling, and bottom-tab navigator. The feature introduces small Profile-specific presentation components:

- `ProfileHeader`
- `ProfileSummaryCard`
- `FinancialOverview` and `FinancialMetricCard`
- `ProfileMenuSection` and `ProfileMenuRow`
- `ConnectedServicesSection` and `ServiceStatusBadge`
- `LogoutButton`

Existing `AppCard`, `AppText`, `AppButton`, `AppScreen`, theme tokens, shared currency utility, and the existing SVG `ProfileIcon` are reused. Profile menu glyphs are centralized in `src/assets/profileMenuGlyphs.ts`; this avoids Android devices rendering unavailable vector-font glyphs as boxes.

## Navigation and service states

Profile replaces the previous Profile tab placeholder in `BottomTabNavigator`; it does not introduce another tab bar.

There are currently no registered routes for Personal Information, Preferences, Security, Manage Categories, Notifications, Help & Support, or About VanTrack. These rows are intentionally displayed as unavailable and do not navigate to fabricated destinations.

No Gmail or SMS feature API, query, or device-state source currently exists. Both service badges intentionally display `Unavailable`. The badge component supports connected, enabled, disconnected, loading, error, and unavailable states for future service integrations.

Logout reuses the existing auth logout service. It prevents repeat requests while pending, clears the persisted session, Redux auth state, and TanStack Query cache, and then lets auth-aware navigation render the sign-in flow. A remote logout failure still clears the local session according to the established auth behavior.

## Testing and quality checks

Focused commands:

```bash
npx jest src/features/profile --runInBand
npx jest src/features/profile src/shared/utils/currency src/features/transactions/components/__tests__/TransactionAmountSection.test.tsx --runInBand
```

Quality commands:

```bash
npx tsc --noEmit
npm run lint
npx prettier --check src/assets/profileMenuGlyphs.ts src/features/profile
git diff --check
```

The full suite was run with:

```bash
npx jest --runInBand --forceExit
```

The suite passed with 73 suites and 614 tests. `--forceExit` is required because Jest leaves asynchronous handles open after its tests finish. The repository-wide `npm run format:check` reports formatting issues in unrelated baseline files; all FE-020 files pass scoped Prettier validation.

## Android QA and design verification

Physical Android testing verified:

- Profile is reachable from the existing bottom tab and remains active.
- The screen receives real signed-in profile data.
- Dashboard monthly expense and Profile Spent matched for the tested account.
- Missing budget and derived remaining values render as `Not available`.
- Connected Services shows the actual available state: `Unavailable`.
- Account, services, App, logout sections, scrolling, bottom navigation, and safe-area layout render correctly.
- Logout returns to the sign-in screen.

The supplied Profile reference was used for hierarchy, spacing, cards, badge treatment, menu rows, logout treatment, and bottom-tab comparison. Android QA identified and corrected the summary-avatar and menu-glyph rendering issues.

## Deferred backend and product work

- Provide a Gmail connection status API/query.
- Provide an SMS permission/sync status API or device-state source.
- Register product-approved detail routes before enabling Account and App row navigation.
- Add explicit reporting-period and currency metadata to the Dashboard financial response if cross-source verification is required.
- Provide an account/subscription field if an account-status badge is required.
