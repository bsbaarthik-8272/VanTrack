# VanTrack Authentication Architecture

**Ticket:** FE-011 — Authentication Infrastructure
**Epic:** EPIC-02 — Authentication
**Status:** Implemented
**Authentication:** JWT Bearer Authentication
**Platform:** React Native / Android
**Backend:** Spring Boot REST API

---

## 1. Overview

VanTrack authentication uses JWT-based authentication with an access token and refresh token.

The frontend separates authentication responsibilities across dedicated layers:

```text
┌─────────────────────────────────────────────────────────────┐
│                     Spring Boot Backend                     │
│                                                             │
│  Register │ Login │ Refresh │ Logout │ Profile             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ REST / JSON
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Shared Axios Client                      │
│                                                             │
│ Request Interceptor → Authorization                         │
│ Response Interceptor → 401 / Error Handling                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                     Auth Feature                            │
│                                                             │
│ API │ Storage │ Redux │ Services │ Hooks                    │
└─────────────────────────────────────────────────────────────┘
```

The authentication architecture follows the project's hybrid feature-based architecture.

---

# 2. Backend Authentication Contract

The frontend integrates with these backend endpoints:

| Operation      | Endpoint                     | Authentication      |
| -------------- | ---------------------------- | ------------------- |
| Register       | `POST /api/v1/auth/register` | Public              |
| Login          | `POST /api/v1/auth/login`    | Public              |
| Refresh        | `POST /api/v1/auth/refresh`  | Public              |
| Logout         | `POST /api/v1/auth/logout`   | Authentication flow |
| Profile        | `GET /api/v1/auth/profile`   | Protected           |
| Update Profile | `PUT /api/v1/auth/profile`   | Protected           |

The backend contract defines JWT access and refresh tokens for login and refresh operations.

---

# 3. Authentication Data

## 3.1 Register Request

```json
{
  "name": "User Name",
  "email": "user@example.com",
  "password": "password"
}
```

Frontend type:

```ts
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}
```

## 3.2 Register Response

Registration returns user information only.

```json
{
  "id": 1,
  "name": "User Name",
  "email": "user@example.com"
}
```

Frontend type:

```ts
export interface RegisterResponse {
  id: number;
  name: string;
  email: string;
}
```

Registration does not return JWT tokens.

Therefore registration does not automatically establish an authenticated session.

---

# 4. Login

## Endpoint

```http
POST /api/v1/auth/login
```

## Request

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

## Response

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "tokenType": "Bearer"
}
```

Frontend type:

```ts
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}
```

The login flow is:

```text
Login Request
     ↓
POST /api/v1/auth/login
     ↓
LoginResponse
     ↓
Save Session
     ↓
Retrieve Profile
     ↓
Update Redux Authentication State
     ↓
Authenticated Application
```

---

# 5. Token Storage

Persistent authentication credentials are isolated behind:

```text
src/features/auth/storage/authStorage.ts
```

The rest of the application should not directly interact with MMKV.

The storage boundary exposes:

```ts
authStorage.saveSession();
authStorage.getSession();
authStorage.clearSession();
```

The persisted session contains:

```text
accessToken
refreshToken
tokenType
```

It does not contain:

```text
password
```

The underlying persistence mechanism is MMKV, but the application depends on the `authStorage` abstraction rather than directly coupling authentication consumers to MMKV.

---

# 6. Session Restoration

Session restoration occurs through the authentication service layer.

Conceptual flow:

```text
Application Startup
        ↓
Read authStorage
        ↓
Session exists?
   ┌────┴────┐
   │         │
  YES        NO
   │         │
   ↓         ↓
Restore    Clear/Remain
Session    Unauthenticated
   │
   ↓
Retrieve/Validate Profile
   │
   ↓
Authenticated Application
```

Authentication state therefore controls whether the application enters the authenticated portion of the navigation tree.

---

# 7. Redux Authentication State

Redux owns client-side authentication/session state.

It is responsible for representing authentication status and the authenticated user.

Conceptually:

```text
AuthState
├── status
├── user
└── accessToken
```

Redux does not replace persistent authentication storage.

Persistent credentials remain behind:

```text
authStorage
```

This separation prevents Redux from becoming the persistence layer.

---

# 8. Redux Ownership vs Persistent Storage

The responsibilities are intentionally separated.

### Redux owns

```text
Authentication status
Authenticated user
Current access-token state required by application state
```

### Auth Storage owns

```text
Persistent access token
Persistent refresh token
Token type
```

### Redux does not own

```text
Password
Refresh token persistence
```

### Auth Storage does not own

```text
Navigation
UI state
Server data
```

---

# 9. Axios Authentication Integration

VanTrack uses the shared Axios client established by FE-009.

Authentication does not create a second Axios instance.

The request path is:

```text
Feature
   ↓
Feature API
   ↓
Shared apiClient
   ↓
Request Interceptor
   ↓
Auth Storage
   ↓
Authorization Header
   ↓
Backend
```

---

# 10. Access Token Injection

The shared request interceptor reads the current session:

```text
authStorage.getSession()
```

When an access token exists, it adds:

```http
Authorization: Bearer <access-token>
```

The token is never included in development API logs.

The request interceptor logs only:

```text
HTTP method
URL
```

It does not log:

```text
Authorization
accessToken
refreshToken
password
request headers
```

---

# 11. Token Refresh

Access tokens are refreshed through:

```http
POST /api/v1/auth/refresh
```

Request:

```json
{
  "refreshToken": "..."
}
```

Response:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "tokenType": "Bearer"
}
```

The refresh flow is:

```text
Protected API Request
        ↓
       401
        ↓
Refresh Manager
        ↓
Read refreshToken
        ↓
POST /api/v1/auth/refresh
        ↓
New accessToken + refreshToken
        ↓
Save Session
        ↓
Retry Original Request
```

---

# 12. Concurrent Refresh Protection

Multiple requests can fail simultaneously:

```text
Request A ──→ 401
Request B ──→ 401
Request C ──→ 401
```

The refresh manager maintains a shared refresh promise.

Conceptually:

```text
             401
              │
       ┌──────┼──────┐
       ▼      ▼      ▼
       A      B      C
       │      │      │
       └──────┼──────┘
              ↓
       Single Refresh
              ↓
       Shared Promise
              ↓
       New Access Token
              ↓
       Retry Requests
```

This prevents multiple simultaneous refresh requests from being generated for the same expired session.

---

# 13. Refresh Loop Protection

A request that has already been retried is marked internally:

```text
_authRetry
```

Before retrying, the refresh manager checks whether the request has already been retried.

Conceptually:

```text
401
 ↓
_authRetry?
 ├── YES → Stop retrying
 └── NO  → Refresh
```

This prevents an endless cycle such as:

```text
401
 ↓
Refresh
 ↓
Retry
 ↓
401
 ↓
Refresh
 ↓
Retry
...
```

---

# 14. Refresh Endpoint Exclusion

The refresh manager does not attempt to refresh when the failed request itself is one of the authentication endpoints that must not recursively trigger refresh behavior.

Excluded authentication operations include:

```text
/api/v1/auth/login
/api/v1/auth/refresh
/api/v1/auth/logout
```

This prevents authentication requests from entering inappropriate refresh cycles.

---

# 15. Refresh Failure

If the refresh token is missing or the refresh operation fails:

```text
Refresh Failure
      ↓
Clear Authentication Session
      ↓
Return null
      ↓
Do not retry indefinitely
      ↓
Authentication becomes invalid
```

The local session is cleared through:

```ts
clearAuthenticationSession();
```

This ultimately clears the persistent authentication credentials.

---

# 16. Logout

Logout uses:

```http
POST /api/v1/auth/logout
```

Request:

```json
{
  "refreshToken": "..."
}
```

The frontend logout flow is:

```text
Logout
   ↓
Read Session
   ↓
Send Refresh Token
   ↓
POST /api/v1/auth/logout
   ↓
Clear Local Session
```

The local session is cleared in a `finally` block.

Therefore, even if the backend logout request fails, local authentication credentials are removed.

---

# 17. Profile Integration

The authenticated user's server-side profile is server state.

The profile contains:

```text
id
name
email
currency
timezone
monthlyBudget
notificationsEnabled
createdAt
```

Profile retrieval is integrated through the existing profile feature boundary.

The profile endpoint is:

```http
GET /api/v1/auth/profile
```

Profile updates use:

```http
PUT /api/v1/auth/profile
```

Updateable fields:

```text
name
currency
timezone
monthlyBudget
notificationsEnabled
```

The profile is not treated as persistent authentication credentials.

---

# 18. Redux vs TanStack Query

VanTrack uses Redux and TanStack Query for different responsibilities.

## Redux

Redux owns authentication/session state:

```text
Authentication status
Authenticated user
Authentication-related client state
```

## TanStack Query

TanStack Query owns server state:

```text
Profile
Dashboard
Transactions
Analytics
Reports
```

Conceptually:

```text
              Application State
                     │
          ┌──────────┴──────────┐
          │                     │
        Redux              TanStack Query
          │                     │
          ▼                     ▼
   Auth / Session          Server State
```

This prevents duplication of server state between Redux and TanStack Query.

---

# 19. Query Cache and Logout

Authentication-sensitive server data should not remain available after logout.

The intended logout lifecycle is:

```text
Logout
   ↓
Backend Logout
   ↓
Clear Auth Session
   ↓
Clear Redux Authentication State
   ↓
Clear Private TanStack Query Data
   ↓
Unauthenticated Navigation
```

Private server data must not leak between authenticated sessions.

---

# 20. Navigation Integration

Authentication state drives the root navigation architecture.

Conceptually:

```text
                     Auth State
                         │
          ┌──────────────┼──────────────┐
          │              │              │
          ▼              ▼              ▼
   INITIALIZING    UNAUTHENTICATED   AUTHENTICATED
          │              │              │
          ▼              ▼              ▼
     Startup /       AuthNavigator   MainNavigator
      Splash
```

Authentication services should not contain arbitrary:

```ts
navigation.navigate(...)
```

calls.

Navigation reacts to authentication state instead.

This keeps authentication infrastructure independent from navigation implementation.

---

# 21. Error Handling

Authentication requests use the existing FE-010 error architecture.

Relevant backend status categories include:

```text
400 → Bad request / validation
401 → Authentication failure
409 → Conflict / email already exists
500 → Server error
```

The shared Axios response interceptor normalizes API failures before they reach feature-level consumers.

Authentication infrastructure therefore does not need to create a separate error system.

---

# 22. Security Rules

Authentication infrastructure follows these rules.

### Never persist

```text
password
```

### Never log

```text
accessToken
refreshToken
Authorization header
password
request headers
response bodies containing credentials
```

### Development API logging

Development logs contain only safe diagnostic information such as:

```text
HTTP method
URL
HTTP status
error status/code
```

Credentials are intentionally excluded.

---

# 23. Authentication Architecture

Complete high-level architecture:

```text
                           ┌─────────────────────┐
                           │   Spring Boot API   │
                           │                     │
                           │ Register            │
                           │ Login               │
                           │ Refresh             │
                           │ Logout              │
                           │ Profile             │
                           └──────────┬──────────┘
                                      │
                                      ▼
                           ┌─────────────────────┐
                           │   Shared Axios      │
                           │      Client         │
                           └──────────┬──────────┘
                                      │
                         ┌────────────┴────────────┐
                         │                         │
                         ▼                         ▼
                  Request Interceptor      Response Interceptor
                         │                         │
                         │                         ▼
                         │                       401
                         │                         │
                         │                         ▼
                         │                 Refresh Manager
                         │                         │
                         │                         ▼
                         │                 Refresh Endpoint
                         │                         │
                         │                         ▼
                         │                  Retry Request
                         │
                         ▼
                    authStorage
                         │
              ┌──────────┴──────────┐
              │                     │
              ▼                     ▼
         Access Token         Refresh Token
         Persistence          Persistence


                         Auth Feature
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
          API Layer        Services          Redux
             │                │                │
             │                │                ▼
             │                │          Auth State
             │                │
             │                ▼
             │         Session Management
             │
             ▼
        Backend API


                     Server State
                          │
                          ▼
                   TanStack Query
                          │
          ┌───────────────┼────────────────┐
          │               │                │
          ▼               ▼                ▼
       Profile        Dashboard       Transactions
```

---

# 24. Authentication Request Lifecycle

## Normal authenticated request

```text
Feature
 ↓
TanStack Query / Feature Service
 ↓
Feature API
 ↓
Shared Axios
 ↓
Request Interceptor
 ↓
authStorage.getSession()
 ↓
Authorization: Bearer <access-token>
 ↓
Backend
 ↓
Response
```

## Expired access token

```text
Feature Request
 ↓
Authorization Header
 ↓
Backend
 ↓
401
 ↓
Response Interceptor
 ↓
Refresh Manager
 ↓
POST /auth/refresh
 ↓
Save New Session
 ↓
Retry Original Request
 ↓
Backend
 ↓
Successful Response
```

## Invalid refresh token

```text
Feature Request
 ↓
401
 ↓
Refresh Manager
 ↓
Refresh Failure
 ↓
Clear Session
 ↓
No Further Retry
 ↓
Unauthenticated State
 ↓
Auth Navigation
```

---

# 25. Feature Boundaries

Authentication code is organized according to responsibility.

```text
src/features/auth/
├── api/
│   ├── authApi.ts
│   └── index.ts
│
├── components/
├── hooks/
│   ├── useAuth.ts
│   └── index.ts
│
├── navigation/
├── screens/
├── services/
│   ├── authSessionManager.ts
│   ├── logout.ts
│   ├── refreshManager.ts
│   ├── sessionRestoration.ts
│   └── index.ts
│
├── storage/
│   └── authStorage.ts
│
├── store/
│   ├── authSlice.ts
│   └── index.ts
│
├── types/
│   └── index.ts
│
└── validation/
```

Authentication infrastructure should remain within these boundaries instead of spreading token handling across unrelated features.

---

# 26. Security Verification Summary

FE-011 security verification confirmed:

```text
Password persistence             PASS
Access-token logging             PASS
Refresh-token logging            PASS
Authorization-header logging     PASS
Credential API logging            PASS
Logout credential clearing        PASS
Refresh failure cleanup           PASS
Refresh loop prevention           PASS
Concurrent refresh protection    PASS
```

---

# 27. Related Infrastructure

Authentication depends on the following existing frontend infrastructure:

```text
FE-005
Environment Configuration

FE-007
Navigation

FE-008
State Management

FE-009
API Networking

FE-010
Global Error Handling
```

FE-011 extends these foundations rather than replacing them.

---

# 28. Architectural Principles

The authentication implementation follows these principles:

1. **One shared Axios client**
2. **Feature-level API boundaries**
3. **Persistent credentials behind `authStorage`**
4. **Redux owns authentication state**
5. **TanStack Query owns server state**
6. **401 handling belongs to shared API infrastructure**
7. **Refresh operations are centralized**
8. **Concurrent refresh requests share one refresh operation**
9. **Authentication services do not directly control navigation**
10. **Credentials are excluded from development logging**
11. **Passwords are never persisted**
12. **Failed refresh operations terminate the local session**
13. **Registration does not implicitly log the user in**
14. **Private server data must be cleared when authentication ends**

---

# 29. FE-011 Completion State

The authentication infrastructure has been verified through:

```text
Authentication implementation
        ↓
Security verification
        ↓
Authentication flow verification
        ↓
TypeScript verification
        ↓
ESLint verification
        ↓
Android verification
        ↓
Architecture documentation
```

The remaining FE-011 task is the final source-control workflow:

```text
Task 24
Commit → Push → Merge → Push main → Clean working tree
```
