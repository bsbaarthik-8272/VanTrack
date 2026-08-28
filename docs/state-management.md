# VanTrack State Management

## Overview

VanTrack uses a hybrid state-management architecture.

The application separates state according to its ownership and lifecycle rather than placing all state into a single state-management solution.

The primary state-management technologies are:

- Redux Toolkit for client/application state
- TanStack Query for server/API state
- React local state for component-specific state
- React Navigation for navigation state

---

# State Ownership

## 1. Redux — Client/Application State

Redux owns global client-side state that needs to be shared across multiple parts of the application.

Use Redux when state:

- Is required by multiple unrelated components or screens
- Represents global application state
- Requires centralized updates
- Represents client-side state rather than server data

Examples:

- Authentication/session-related client state
- Global application preferences
- Global UI state
- Cross-feature client state

### Rule

Do not use Redux as a general-purpose cache for API responses.

---

# 2. TanStack Query — Server/API State

TanStack Query owns data that originates from the backend or external APIs.

Use TanStack Query for:

- API queries
- API mutations
- Server responses
- Cached server data
- Background refetching
- Request loading and error states
- Server-state synchronization

Examples:

- Transactions retrieved from the backend
- Dashboard data
- Analytics data
- User profile data
- Reports
- Gmail synchronization data
- SMS synchronization data

### Rule

If the source of truth is the backend or an external API, prefer TanStack Query.

---

# 3. Local Component State

React component state should be used for state that is local to a component or a small UI scope.

Examples:

- Modal visibility
- Form input values
- Temporary UI selections
- Expanded/collapsed sections
- Local UI interaction state

Example:

```tsx
const [isModalOpen, setIsModalOpen] = useState(false);
```
