VANTRACK
DASHBOARD SCREEN
FE-014 — TECHNICAL DOCUMENTATION

============================================================

1. INTRODUCTION
   \============================================================

The Dashboard is the main financial overview screen of the VanTrack
application.

Its purpose is to give the user a quick understanding of their
financial activity without requiring them to open individual
transactions.

When the user opens the Dashboard, the application retrieves the
latest financial information from the backend and presents it in
multiple sections.

The Dashboard provides:

1. Personalized greeting
2. Current month information
3. Monthly expense
4. Monthly income
5. Monthly savings
6. Month-over-month financial comparison
7. Highest spending category
8. Latest transactions
9. Pull-to-refresh
10. Navigation to the complete Transactions screen
11. Loading and error handling
12. Accessibility support

============================================================ 2. DASHBOARD USER EXPERIENCE
============================================================

The Dashboard follows this general flow:

User opens Dashboard
|
v
Dashboard requests financial data
|
+----------------------+
| |
v v
Dashboard API Comparison API
| |
+----------+-----------+
|
v
Profile API
|
v
Dashboard UI renders
|
+-----------+------------+
| | |
v v v
Overview Category Transactions
| | |
| | +--> View All
| | |
| | v
| | Transactions
| | Screen
| |
+-----------+
|
v
Pull to Refresh

The Dashboard is therefore not responsible for calculating the
financial information itself.

The backend provides the financial values and the frontend is
responsible for presenting those values in a user-friendly format.

============================================================ 3. DASHBOARD SCREEN STRUCTURE
============================================================

The Dashboard screen is composed of the following sections:

DashboardScreen
|
+-- DashboardHeader
|
+-- MonthlyOverview
|
+-- HighestSpendingCategory
|
+-- RecentTransactions

Each section has a separate responsibility.

DashboardScreen
|
|-- Controls data loading
|-- Controls error handling
|-- Controls refresh
|-- Obtains profile currency
|-- Handles navigation
|
+-- DashboardHeader
| |
| +-- Greeting
| +-- User name
| +-- Avatar
| +-- Month and year
|
+-- MonthlyOverview
| |
| +-- Monthly expense
| +-- Monthly income
| +-- Monthly savings
| +-- Income comparison
| +-- Expense comparison
| +-- Savings comparison
|
+-- HighestSpendingCategory
| |
| +-- Category
| +-- Category expense
|
+-- RecentTransactions
|
+-- Latest four transactions
+-- Merchant
+-- Category
+-- Date
+-- Amount
+-- Transaction type
+-- Category icon
+-- View all

============================================================ 4. FEATURE LOCATION
============================================================

The Dashboard is implemented inside the dashboard feature.

Expected feature structure:

src/features/dashboard/

    components/
        DashboardHeader.tsx
        MonthlyOverview.tsx
        HighestSpendingCategory.tsx
        RecentTransactions.tsx

    hooks/
        useDashboardQuery.ts
        useDashboardComparisonQuery.ts

    screens/
        DashboardScreen.tsx

    types/
        DashboardResponse
        MonthlyComparisonResponse
        TransactionResponse

Dashboard-specific tests are maintained alongside the feature:

src/features/dashboard/

    components/
        __tests__/
            DashboardHeader.test.tsx
            MonthlyOverview.test.tsx
            HighestSpendingCategory.test.tsx
            RecentTransactions.test.tsx

    screens/
        __tests__/
            DashboardScreen.test.tsx

============================================================ 5. DASHBOARD SCREEN RESPONSIBILITY
============================================================

DashboardScreen is the container/orchestration layer for the Dashboard.

It does not contain the detailed UI implementation of every section.

Instead, it:

1. Requests Dashboard data.
2. Requests comparison data.
3. Requests profile data.
4. Determines whether the screen is loading.
5. Determines whether an error occurred.
6. Handles retry.
7. Handles pull-to-refresh.
8. Passes data to child components.
9. Passes currency to child components.
10. Handles navigation from RecentTransactions.

The main hooks used by DashboardScreen are:

useDashboardQuery()

useDashboardComparisonQuery()

useProfile()

============================================================ 6. DASHBOARD API
============================================================

The Dashboard obtains its primary financial information from:

GET /api/v1/dashboard

The backend returns DashboardResponse.

DashboardResponse contains:

monthlyIncome
monthlyExpense
monthlySavings
transactionCount
highestSpendingCategory
highestCategoryExpense
recentTransactions

Example conceptual response:

{
"monthlyIncome": 74750.00,
"monthlyExpense": 277260.00,
"monthlySavings": -202510.00,
"transactionCount": 120,
"highestSpendingCategory": "Food",
"highestCategoryExpense": 8450.00,
"recentTransactions": [...]
}

The frontend does not hard-code these financial values.

The values displayed by the Dashboard are obtained from the API
response.

============================================================ 7. MONTHLY COMPARISON API
============================================================

The Dashboard also retrieves month-over-month comparison information.

Endpoint:

GET /api/v1/dashboard/comparison

The response contains:

currentMonthIncome
previousMonthIncome
incomeChangePercentage

currentMonthExpense
previousMonthExpense
expenseChangePercentage

currentMonthSavings
previousMonthSavings
savingsChangePercentage

currentMonthTransactionCount
previousMonthTransactionCount

The Dashboard currently uses the percentage change values for the
comparison section.

The three displayed comparison values are:

Income change
Expense change
Savings change

Example:

Income ↓ -2.92%
Expense ↑ +13.94%
Savings ↑ +21.74%

The comparison values are displayed inside MonthlyOverview.

============================================================ 8. PROFILE CURRENCY
============================================================

The Dashboard obtains the user's currency from the profile.

The profile is accessed using:

useProfile()

The currency is passed to the Dashboard components.

For example:

currency = "INR"

The currency is used when formatting:

1. Monthly expense
2. Monthly income
3. Monthly savings
4. Highest category expense
5. Transaction amounts

This allows the Dashboard to display monetary values using the
user's configured currency rather than assuming a fixed currency.

============================================================ 9. DASHBOARD HEADER
============================================================

DashboardHeader is responsible for the top section of the Dashboard.

It displays:

- Greeting
- User name
- Avatar
- Current month
- Current year

Example:

Good morning, Sai
September 2026

The greeting is calculated from the current device time.

Greeting rules:

05:00 - 11:59
Good morning

12:00 - 16:59
Good afternoon

17:00 - 20:59
Good evening

21:00 - 04:59
Good night

The header also displays the current month and year.

Example:

September 2026

The avatar currently displays:

S

The header has accessibility information describing the greeting,
user name, and current month/year.

============================================================ 10. MONTHLY OVERVIEW
============================================================

MonthlyOverview is the primary financial summary section.

It displays the current month's:

- Expense
- Income
- Savings

The main expense amount is displayed prominently.

Example:

Monthly Overview

Monthly Expense

₹2,77,260.00

Below the main expense value, the section displays:

Income
₹74,750.00

Savings
-₹2,02,510.00

The section also displays comparison information:

Compared to last month

Income ↓ -2.92%
Expense ↑ +13.94%
Savings ↑ +21.74%

The component receives:

dashboard
comparison
currency

MonthlyOverview does not request data directly.

DashboardScreen provides the data to it.

============================================================ 11. HIGHEST SPENDING CATEGORY
============================================================

HighestSpendingCategory identifies the category with the highest
expense for the current Dashboard period.

It displays:

Highest Spending Category

Food

₹8,450

The component receives:

dashboard
currency

The category comes from:

highestSpendingCategory

The amount comes from:

highestCategoryExpense

If Dashboard data is unavailable, the component uses a safe fallback
for the category and amount rather than crashing.

============================================================ 12. RECENT TRANSACTIONS
============================================================

RecentTransactions displays the latest transactions on the Dashboard.

The Dashboard displays a maximum of four transactions.

The transactions are sorted using:

transactionDate

The newest transaction is displayed first.

After sorting, only the latest four transactions are selected.

Example:

Swiggy
Food • 19 Sept

- ₹450
  Expense

Each transaction contains:

Merchant
Category
Transaction date
Amount
Transaction type

============================================================ 13. TRANSACTION SOURCES
============================================================

RecentTransactions can display transactions regardless of where they
originated.

Supported transaction sources include:

MANUAL
EMAIL
SMS

The Dashboard does not need separate UI sections for these sources.

All valid transactions are presented through the same RecentTransactions
component.

For example:

Manual transaction
|
v
TransactionResponse
|
v
RecentTransactions

Email transaction
|
v
TransactionResponse
|
v
RecentTransactions

SMS transaction
|
v
TransactionResponse
|
v
RecentTransactions

This keeps the Dashboard UI independent of the transaction source.

============================================================ 14. INCOME AND EXPENSE DISPLAY
============================================================

Transactions can represent either income or expense.

The transaction type determines how the amount is displayed.

Expense:

- ₹450

Income:

- ₹50,000

Expense transactions use the expense presentation.

Income transactions use the income presentation.

The transaction type is also displayed as:

Expense

or

Income

============================================================ 15. TRANSACTION CATEGORY ICONS
============================================================

RecentTransactions displays an icon based on the transaction category.

Currently supported Dashboard category icons include:

Food
Salary
Travel
Shopping

Example:

Food
-> Food icon

Salary
-> Salary icon

Travel
-> Travel icon

Shopping
-> Shopping icon

If a category does not match the explicitly supported categories,
the component uses the Shopping icon as the fallback.

============================================================ 16. TRANSACTION DATE DISPLAY
============================================================

Transaction dates are converted into user-friendly labels.

If a transaction occurred today:

The time is displayed.

Example:

10:30 AM

If the transaction occurred yesterday:

Yesterday

For older transactions:

Day + month

Example:

19 Sept

If the date cannot be parsed:

The original transaction date value is displayed.

============================================================ 17. VIEW ALL TRANSACTIONS
============================================================

The Dashboard only displays the latest four transactions.

The user can select:

View all →

This action navigates to:

TAB_ROUTES.TRANSACTIONS

The navigation is handled by DashboardScreen.

RecentTransactions does not directly know the destination route.

Instead, DashboardScreen provides the onViewAll callback.

Flow:

User taps "View all"
|
v
RecentTransactions
|
v
onViewAll()
|
v
DashboardScreen
|
v
navigation.navigate(
TAB_ROUTES.TRANSACTIONS
)

============================================================ 18. LOADING STATE
============================================================

DashboardScreen uses the loading state from useDashboardQuery().

When:

isDashboardLoading = true

The screen displays:

AppLoader

with the message:

Loading dashboard...

During this state, Dashboard content is not displayed.

============================================================ 19. ERROR STATE
============================================================

If the Dashboard API request fails:

isDashboardError = true

The error is passed through:

handleAppError()

The processed error is then displayed using:

AppErrorState

The user receives a retry action.

Error flow:

Dashboard API
|
v
Request fails
|
v
useDashboardQuery
|
v
DashboardScreen
|
v
handleAppError
|
v
AppErrorState
|
v
Retry
|
v
refetchDashboard()

This keeps backend errors from being displayed directly to the user
when a user-friendly error presentation is available.

============================================================ 20. EMPTY DASHBOARD DATA
============================================================

If the Dashboard request does not provide Dashboard data and the
screen is not actively loading or displaying an error, the screen
falls back to the Dashboard loading state.

This prevents the Dashboard components from attempting to render
undefined Dashboard data.

============================================================ 21. EMPTY TRANSACTIONS
============================================================

A Dashboard can exist even when there are no recent transactions.

In this situation, RecentTransactions displays:

No recent transactions

The Dashboard itself does not fail because the transaction list is
empty.

============================================================ 22. PULL TO REFRESH
============================================================

The Dashboard supports pull-to-refresh.

The RefreshControl uses:

isDashboardRefetching

When the user pulls down to refresh:

refetchDashboard()

is called.

Flow:

User pulls Dashboard down
|
v
RefreshControl
|
v
refetchDashboard()
|
v
Dashboard API
|
v
Updated Dashboard data
|
v
Dashboard UI

During the refresh request, the RefreshControl displays its refreshing
state.

============================================================ 23. DATA FLOW
============================================================

The complete Dashboard data flow is:

                    Backend
                       |
          +------------+------------+
          |                         |
          v                         v

GET /api/v1/dashboard GET /api/v1/dashboard/comparison
| |
v v
DashboardResponse MonthlyComparisonResponse
| |
+------------+------------+
|
v
DashboardScreen
|
+--------+--------+
| | |
v v v
Overview Category Transactions
|
v
Dashboard UI

Profile currency follows a separate path:

Profile API
|
v
useProfile()
|
v
DashboardScreen
|
+--> MonthlyOverview
|
+--> HighestSpendingCategory
|
+--> RecentTransactions

============================================================ 24. COMPONENT DATA CONTRACT
============================================================

DashboardScreen passes the following data:

DashboardHeader:

name

MonthlyOverview:

dashboard
comparison
currency

HighestSpendingCategory:

dashboard
currency

RecentTransactions:

transactions
currency
onViewAll

This keeps each component focused on its own presentation
responsibility.

============================================================ 25. RESPONSIVE DESIGN AND THEME
============================================================

The Dashboard uses the shared VanTrack theme system.

The implementation uses shared theme values for:

- Colors
- Typography
- Spacing
- Border radius
- Dimensions

The Dashboard does not depend on a fixed device width.

The UI is designed to adapt to the available screen width.

The Dashboard visual implementation was verified against the approved
Figma design.

============================================================ 26. ACCESSIBILITY
============================================================

Accessibility has been included throughout the Dashboard.

DashboardHeader:

- Header accessibility role
- Accessible description
- Profile avatar accessibility label

MonthlyOverview:

- Summary accessibility information
- Financial values included in the accessibility description

HighestSpendingCategory:

- Summary accessibility information
- Category and amount included in the accessibility description

RecentTransactions:

- Transaction accessibility descriptions
- View all button accessibility label

Pull-to-refresh:

- Refresh dashboard accessibility label

The purpose is to make the important financial information available
to users who rely on accessibility services.

============================================================ 27. TESTING STRATEGY
============================================================

The Dashboard is tested at two levels:

1. Component testing
2. Screen-level testing

Component tests verify the behavior of individual Dashboard UI
components.

Screen tests verify that DashboardScreen correctly connects:

- API hooks
- Profile data
- Dashboard components
- Navigation
- Refresh
- Loading
- Error handling

============================================================ 28. DASHBOARD TEST COVERAGE
============================================================

DashboardHeader:

10 tests

MonthlyOverview:

11 tests

HighestSpendingCategory:

7 tests

RecentTransactions:

15 tests

DashboardScreen:

13 tests

TOTAL:

56 tests

Current result:

Test Suites: 5 passed, 5 total
Tests: 56 passed, 56 total
Snapshots: 0 total

============================================================ 29. IMPORTANT TEST SCENARIOS
============================================================

The Dashboard tests verify:

- Correct greeting based on time
- Correct month and year
- User name rendering
- Avatar rendering
- Monthly expense
- Monthly income
- Monthly savings
- Comparison percentages
- Missing Dashboard data
- Missing comparison data
- Highest spending category
- Highest category amount
- Latest four transactions
- Transaction date sorting
- Income transactions
- Expense transactions
- Manual transactions
- Email transactions
- SMS transactions
- Currency formatting
- Empty transactions
- Invalid dates
- Long merchant names
- Accessibility
- Dashboard loading
- Dashboard error
- Error retry
- Pull-to-refresh
- Refreshing state
- Profile currency
- Transactions navigation

============================================================ 30. ANDROID AND VISUAL VERIFICATION
============================================================

The Dashboard implementation has been verified on Android.

Visual verification against the Figma design has also been completed.

The verification includes the main Dashboard sections:

- Header
- Monthly Overview
- Highest Spending Category
- Recent Transactions
- Spacing
- Typography
- Colors
- Cards
- Transaction rows
- Navigation placement

============================================================ 31. FAILURE AND RECOVERY BEHAVIOR
============================================================

The Dashboard is designed so that a failure in the main Dashboard
request does not result in an unhandled application error.

Failure:

Dashboard API fails
|
v
Error mapped by handleAppError
|
v
AppErrorState
|
v
User selects Retry
|
v
Dashboard request is performed again

For transaction data:

No transactions
|
v
RecentTransactions
|
v
"No recent transactions"

For missing comparison information:

Missing comparison data
|
v
MonthlyOverview
|
v
Safe fallback values

============================================================ 32. DESIGN PRINCIPLES USED
============================================================

The Dashboard follows these implementation principles:

1. UI components should remain reusable.
2. API communication should remain inside query hooks.
3. DashboardScreen should coordinate data rather than contain complex
   presentation logic.
4. Currency should come from the user's profile.
5. Transaction source should not determine Dashboard presentation.
6. Loading and error states should be explicit.
7. Refresh should reuse the existing Dashboard query.
8. Navigation should remain controlled by the screen/navigation layer.
9. Accessibility should be included with the UI implementation.
10. Dashboard values should come from backend data rather than
    hard-coded financial values.

============================================================ 33. DASHBOARD IMPLEMENTATION SUMMARY
============================================================

The completed Dashboard provides a single place for users to understand
their current financial situation.

The screen combines:

Dashboard financial data +
Monthly comparison data +
User profile currency +
Recent transaction data +
Navigation +
Refresh +
Error handling +
Accessibility

The result is a Dashboard that provides:

- Financial summary
- Spending insight
- Recent activity
- Month-over-month comparison
- Direct access to Transactions

============================================================ 34. FE-014 DOCUMENTATION END
============================================================

Feature:

VanTrack Dashboard Screen

Ticket:

FE-014

Feature status:

Implementation complete
Testing complete
Android verification complete
Figma verification complete
Documentation complete

Automated Dashboard tests:

56/56 passing

============================================================
END OF DOCUMENT
============================================================
