# 🚐 VanTrack

A modern, scalable, and production-ready React Native application for personal expense management. VanTrack helps users automatically track income and expenses through manual entries, Gmail integration, SMS synchronization, analytics, and detailed financial reports.

The application follows a **Hybrid Feature-Based Architecture**, making it highly maintainable, scalable, and suitable for enterprise-level development.

---

# 📱 Features

## Current Planned Features

- 🔐 User Authentication
- 📊 Dashboard Overview
- 💸 Income & Expense Tracking
- 📈 Financial Analytics
- 📑 Reports & Export
- 📧 Gmail Expense Import
- 📩 SMS Transaction Synchronization
- 🔔 Notifications & Reminders
- 👤 User Profile Management
- ⚙️ Application Settings
- 🌍 Localization Support
- 🌙 Dark Mode Support (Planned)
- 💾 Offline Storage
- ☁️ Cloud Synchronization (Future)

---

# 🏗 Technology Stack

| Category         | Technology                 |
| ---------------- | -------------------------- |
| Framework        | React Native CLI           |
| Language         | TypeScript                 |
| Navigation       | React Navigation v7        |
| State Management | Redux Toolkit              |
| Server State     | TanStack Query             |
| HTTP Client      | Axios                      |
| Forms            | React Hook Form            |
| Validation       | Zod                        |
| Local Storage    | MMKV                       |
| Date Library     | Day.js                     |
| Charts           | react-native-gifted-charts |
| Animations       | React Native Reanimated    |
| Bottom Sheets    | @gorhom/bottom-sheet       |
| Icons            | react-native-vector-icons  |
| Code Quality     | ESLint + Prettier          |

---

# 📂 Project Structure

```text
src/
├── app/
├── features/
├── localization/
├── services/
├── shared/
└── store/
```

The project follows a **Hybrid Feature-Based Architecture**, where business logic is grouped by feature while reusable infrastructure remains centralized.

---

# 🏛 Architecture Overview

## app/

Contains the application bootstrap and initialization logic.

Responsibilities:

- Application configuration
- Navigation setup
- Global providers
- Root App component

---

## features/

Contains all business domains.

Each feature owns its own:

- API layer
- Components
- Screens
- Hooks
- Services
- Store
- Types
- Utilities

Examples:

- Authentication
- Dashboard
- Transactions
- Analytics
- Reports
- Gmail
- SMS
- Notifications
- Profile
- Settings

Each feature is isolated to minimize coupling and maximize maintainability.

---

## shared/

Contains reusable code shared across multiple features.

Includes:

- Components
- Theme
- API Client
- Constants
- Hooks
- Utilities
- Validation
- Types
- Assets

Feature-specific code should never be placed inside the shared module.

---

## API Networking

VanTrack uses a centralized Axios-based API networking layer. Feature modules must not create independent Axios instances or make direct HTTP requests throughout screens and components.

The API architecture follows this flow:

```text
Feature
   ↓
TanStack Query
   ↓
Feature API
   ↓
Shared API Client
   ↓
Axios
   ↓
Spring Boot
```

### API Responsibilities

The API layer is divided into two levels.

#### Shared API

The shared API contains infrastructure that is common to all features:

```text
src/shared/api/

├── client/
│   ├── apiClient.ts
│   └── index.ts
│
├── interceptors/
│   ├── requestInterceptor.ts
│   ├── responseInterceptor.ts
│   └── index.ts
│
├── errors/
├── requests/
├── types/
└── index.ts
```

The shared API is responsible for:

- Centralized Axios configuration
- API base URL configuration
- Request defaults
- Request interceptor infrastructure
- Response interceptor infrastructure
- API error normalization
- Request cancellation compatibility
- Common API types

#### Feature API

Feature-specific endpoint logic belongs inside the owning feature.

For example:

```text
src/features/
└── transactions/
    └── api/
        ├── transactionApi.ts
        └── types.ts
```

Other feature API boundaries include:

```text
src/features/auth/api/
src/features/transactions/api/
src/features/dashboard/api/
src/features/analytics/api/
src/features/reports/api/
src/features/profile/api/
src/features/settings/api/
src/features/gmail/api/
src/features/sms/api/
src/features/notifications/api/
```

Feature API modules should contain knowledge about their own backend endpoints. Shared API infrastructure should remain independent of individual business features.

---

### API Client

The centralized Axios client is located at:

```text
src/shared/api/client/apiClient.ts
```

Features should use the shared `apiClient` instead of creating their own Axios instances.

Example:

```typescript
import { apiClient } from '@shared/api';

const response = await apiClient.get('/example');
```

The API client is configured with:

- `baseURL`
- Request timeout
- `Content-Type`
- `Accept`

The API base URL is obtained from the application environment configuration.

Do not hardcode backend URLs inside feature modules.

Avoid:

```typescript
import axios from 'axios';

axios.get('https://backend.example.com/api/transactions');
```

Use:

```typescript
import { apiClient } from '@shared/api';

apiClient.get('/transactions');
```

---

### Environment Configuration

API configuration is provided by the environment configuration established in `src/app/config`.

The relationship is:

```text
.env.development
.env.staging
.env.production
        ↓
react-native-config
        ↓
src/app/config/env.ts
        ↓
config.apiBaseUrl
        ↓
Shared Axios Client
```

The Axios client uses:

```typescript
baseURL: config.apiBaseUrl;
```

This allows the backend URL to change by environment without modifying feature source code.

Environment files include:

```text
.env.development
.env.staging
.env.production
.env.example
```

Do not place environment-specific backend URLs directly inside feature API functions.

---

### Request Interceptors

Request interception is centralized in:

```text
src/shared/api/interceptors/requestInterceptor.ts
```

The request interceptor provides a central location for functionality that applies to outgoing API requests.

Authentication credentials are intentionally not implemented in the current API foundation. Authentication and token management will be handled by a separate feature.

Development API logging is limited to non-sensitive request metadata.

Sensitive information such as:

- Access tokens
- Authorization headers
- Passwords
- Request credentials
- Sensitive user data

must never be logged.

---

### Response Interceptors

Response handling is centralized in:

```text
src/shared/api/interceptors/responseInterceptor.ts
```

The response interceptor provides a common processing point for successful responses and API errors.

HTTP and network errors are normalized into the shared `ApiError` representation.

Common error categories include:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
500 Server Error
Network Error
Timeout
Request Cancellation
```

The API interceptor does not display UI alerts, toasts, or other user-facing messages.

User-facing error handling belongs to the appropriate application or feature layer.

---

### API Errors

API errors are represented by the shared `ApiError` type.

The current representation supports:

```typescript
type ApiError = {
  statusCode?: number;
  message: string;
  code?: string;
  details?: unknown;
};
```

The API layer normalizes errors so that consuming layers do not need to handle different Axios error shapes individually.

---

### TanStack Query Integration

TanStack Query manages server state and consumes feature API functions.

The intended pattern is:

```text
Screen
   ↓
Feature Hook
   ↓
TanStack Query
   ↓
Feature API Function
   ↓
Shared API Client
   ↓
Axios
   ↓
Spring Boot Backend
```

For example:

```typescript
const getTransactions = async () => {
  const response = await apiClient.get('/transactions');

  return response.data;
};
```

A feature hook can then consume the feature API function through TanStack Query.

The shared `QueryClient` is configured in:

```text
src/app/queryClient.ts
```

The application provides TanStack Query through:

```text
src/app/providers/AppProviders.tsx
```

Feature API functions should remain independent of UI components.

---

### API Layer Rules

Follow these rules when adding backend integrations:

1. Use the shared `apiClient`.
2. Do not create separate Axios instances inside features.
3. Keep endpoint-specific logic inside the owning feature.
4. Keep reusable networking infrastructure inside `shared/api`.
5. Obtain the backend base URL from application configuration.
6. Use TanStack Query for server-state consumption.
7. Do not display UI notifications directly from Axios interceptors.
8. Do not log authentication credentials or sensitive information.
9. Support request cancellation where the consuming API operation requires it.
10. Avoid introducing abstractions that do not represent an actual backend requirement.

## services/

Contains integrations with external systems.

Examples:

- Gmail
- SMS
- Notifications
- Device Permissions
- Local Storage

Business logic should remain inside feature modules.

---

## store/

Contains the application's global Redux configuration.

Responsibilities:

- Store configuration
- Root reducer
- Middleware
- Typed hooks

Feature slices remain inside their respective feature modules.

---

## localization/

Responsible for multilingual support.

Current language:

- English

Future support:

- Telugu
- Hindi
- Tamil
- Other languages

---

# 📐 Architectural Principles

VanTrack follows several architectural principles:

- Feature-first organization
- Separation of concerns
- Reusable shared modules
- Clean module boundaries
- Dependency inversion
- Public module APIs using barrel exports
- Scalable folder organization
- Enterprise-ready architecture

---

# 📁 Feature Module Structure

Each feature follows a consistent structure.

```text
feature/

├── api/
├── components/
├── hooks/
├── screens/
├── services/
├── store/
├── types/
└── utils/
```

Additional folders are created only when required.

Examples:

- validation/
- navigation/
- widgets/
- filters/
- sync/
- forms/

---

# 🎨 Shared Module Structure

```text
shared/

├── api/
├── assets/
├── components/
├── constants/
├── hooks/
├── theme/
├── types/
├── utils/
└── validation/
```

Everything inside `shared` must be reusable across multiple features.

---

# 🚀 Getting Started

## Prerequisites

Before running the project, install:

- Node.js
- npm
- Java 21
- Android Studio
- Android SDK
- React Native CLI

---

## Install Dependencies

```bash
npm install
```

---

## Environment Configuration

VanTrack supports separate configuration for the following environments:

- Development
- Staging
- Production

### Environment Files

The project uses the following environment files:

````text
.env.development
.env.staging
.env.production
.env.example

## Start Metro

```bash
npm start
````

---

## Run Android

```bash
npm run android
```

---

## Run iOS

```bash
npm run ios
```

---

# 💻 Development Guidelines

To maintain consistency throughout the project, follow these guidelines:

## Theme & Design Token System

VanTrack uses a centralized, TypeScript-typed theme and design-token system built with React Native `StyleSheet`.

The theme provides a single source of truth for reusable visual properties across the application.

### Theme Structure

````text
src/shared/theme/
├── colors/
│   └── index.ts
├── typography/
│   └── index.ts
├── spacing/
│   └── index.ts
├── radius/
│   └── index.ts
├── shadows/
│   └── index.ts
├── dimensions/
│   └── index.ts
├── light/
│   └── index.ts
├── dark/
│   └── index.ts
├── types/
│   └── index.ts
├── index.ts
├── themeProvider.ts
├── useTheme.ts
└── styleSheet.ts

### Feature Development

- Every business feature belongs inside `features/`
- Features should remain independent
- Avoid cross-feature dependencies

---

### Shared Module

Only reusable code belongs inside `shared`.

Examples:

- Buttons
- Cards
- Inputs
- Hooks
- Utility functions

Do not place feature-specific logic inside the shared module.

---

### Services

Services should only communicate with external systems.

Examples:

- Gmail
- SMS
- Notifications
- Storage

Business workflows belong inside feature services.

---

### State Management

Global configuration:

```text
src/store
````

Feature slices:

```text
features/*/store
```

---

### Theme

Never hardcode:

- Colors
- Typography
- Spacing

Always use the centralized theme system.

---

### Imports

Always use path aliases.

Preferred:

```typescript
import { Button } from '@shared/components';
```

Avoid:

```typescript
import { Button } from '../../../../shared/components';
```

---

# 📋 Coding Standards

The project follows the following standards:

- TypeScript Strict Mode
- Functional Components
- React Hooks
- Feature Isolation
- Barrel Exports
- ESLint
- Prettier
- Single Responsibility Principle
- DRY (Don't Repeat Yourself)
- Clean Code Principles

---

# 🧪 Testing

Testing will include:

- Unit Tests
- Component Tests
- Integration Tests
- End-to-End Tests

Testing infrastructure will be added in future iterations.

---

# 📈 Project Roadmap

## Phase 1

- Project Foundation
- Architecture Setup

✅ Completed

---

## Phase 2

- Navigation
- Theme System
- Redux Toolkit
- API Client

---

## Phase 3

- Authentication

- Login
- Registration
- Refresh Token

---

## Phase 4

- Dashboard
- Transactions
- Categories

---

## Phase 5

- Analytics
- Reports

---

## Phase 6

- Gmail Integration

---

## Phase 7

- SMS Synchronization

---

## Phase 8

- Notifications

---

## Phase 9

- Offline Support

---

## Phase 10

- Production Release

---

# 🤝 Contributing

This project follows a structured development workflow.

When contributing:

- Follow the existing folder structure.
- Use TypeScript.
- Follow naming conventions.
- Keep features isolated.
- Write reusable code.
- Avoid unnecessary dependencies.

---

# 📚 Documentation

Project documentation includes:

- Architecture Decision Records (ADR)
- API Documentation
- Jira Task Tracking
- Feature Specifications
- Technical Design Documents

---

# 📄 License

This project is currently private.

All rights reserved.

---

# 👨‍💻 Author

**Sai**

Frontend Developer

VanTrack is being developed as a production-ready React Native application following modern software engineering practices and enterprise architecture standards.
