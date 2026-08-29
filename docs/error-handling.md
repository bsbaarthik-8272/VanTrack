# VanTrack Error Handling Architecture

## 1. Overview

VanTrack uses a centralized error-handling architecture to provide consistent handling of API, network, validation, authentication, authorization, and unexpected application errors.

The architecture separates technical API errors from application-level errors and safe user-facing messages.

The primary error flow is:

Axios
|
v
ApiError
|
v
AppError
|
v
Feature / UI

## 2. Error Flow

The complete error flow is:

Backend / Network
|
v
Axios
|
v
ApiError
|
v
errorMapper
|
v
AppError
|
v
handleAppError
|
v
Feature / UI

### 2.1 Axios Layer

Axios is responsible for communication with the backend.

The API layer handles:

- HTTP responses
- HTTP errors
- Network failures
- Request timeouts
- Request cancellation
- Request and response interception

Axios-specific errors should not leak into feature or UI code.

### 2.2 ApiError

ApiError is the normalized representation of an API-layer error.

It contains:

- statusCode
- message
- code
- details

The API layer is responsible for converting Axios failures into this consistent structure.

### 2.3 AppError

AppError represents the application's understanding of an error.

It contains:

- type
- message
- code
- statusCode
- details

The ErrorType enum provides application-level error classification.

### 2.4 Feature / UI

Feature and UI code should consume AppError rather than directly depending on Axios errors.

Features are responsible for feature-specific error behavior.

UI components are responsible for displaying safe user-facing error messages.

The shared error infrastructure must not contain feature-specific UI behavior.

## 3. Error Categories

The application currently supports the following error categories:

- NETWORK
- TIMEOUT
- API
- AUTHENTICATION
- AUTHORIZATION
- VALIDATION
- NOT_FOUND
- CONFLICT
- UNKNOWN

### 3.1 NETWORK

Represents a network failure where the request cannot successfully reach the backend.

User-facing message:

"Unable to connect. Please check your internet connection."

### 3.2 TIMEOUT

Represents a request that exceeded the configured request timeout.

User-facing message:

"The request took too long. Please try again."

### 3.3 API

Represents a general API or server-side failure.

User-facing message:

"Something went wrong. Please try again."

### 3.4 AUTHENTICATION

Represents an authentication or session-related failure.

Typical HTTP mapping:

401 -> AUTHENTICATION

Authentication behavior such as logout, token refresh, session clearing, and navigation belongs to the authentication feature and not to the shared error layer.

### 3.5 AUTHORIZATION

Represents a failure where the authenticated user does not have permission to perform an operation.

Typical HTTP mapping:

403 -> AUTHORIZATION

### 3.6 VALIDATION

Represents invalid data supplied to the backend.

Typical HTTP mapping:

422 -> VALIDATION

Structured validation information may be retained in the details property for future field-level error handling.

### 3.7 NOT_FOUND

Represents a request for a resource that does not exist.

Typical HTTP mapping:

404 -> NOT_FOUND

### 3.8 CONFLICT

Represents an operation that conflicts with existing application state.

Typical HTTP mapping:

409 -> CONFLICT

### 3.9 UNKNOWN

Represents an error that cannot be safely classified into another supported application error category.

User-facing message:

"Something went wrong. Please try again."

## 4. HTTP Error Mapping

The current application-level HTTP mapping is:

HTTP Status AppError Type

---

401 AUTHENTICATION
403 AUTHORIZATION
404 NOT_FOUND
409 CONFLICT
422 VALIDATION
5xx API

Network failures and timeout failures are classified separately by the API error normalization layer.

## 5. Layer Ownership

### 5.1 API Layer

The API layer owns:

- Axios configuration
- HTTP communication
- Request interceptors
- Response interceptors
- Network error normalization
- Timeout normalization
- API error representation

The API layer must not contain feature-specific UI behavior.

### 5.2 Shared Error Layer

The shared error layer owns:

- AppError
- ErrorType
- API-to-application error mapping
- Safe user-facing message mapping
- Centralized application error handling
- Unexpected error handling infrastructure

The shared error layer must remain independent of feature-specific behavior.

### 5.3 TanStack Query

TanStack Query owns:

- Query state
- Mutation state
- Loading state
- Error state
- Query lifecycle
- Mutation lifecycle
- Request cancellation integration

Query and mutation errors are exposed to application code as AppError.

### 5.4 Redux

Redux should only store error information when the error is genuinely part of application state.

API errors should not automatically be copied into a global Redux error state.

Authentication and session state may be represented in the authentication feature when implemented.

### 5.5 Feature Layer

Features own:

- Endpoint-specific behavior
- Feature-specific error handling
- Feature-specific validation presentation
- Feature-specific recovery behavior

Features should not directly process Axios errors.

### 5.6 UI Layer

UI owns:

- Rendering safe error messages
- Retry actions
- Form field error presentation
- Feature-specific error states

Raw technical errors must not be displayed directly to users.

### 5.7 Navigation

Navigation remains independent from the shared error infrastructure.

The shared error layer must not directly call:

navigation.navigate(...)

Authentication or application state should communicate the relevant state, and navigation should react to that state.

## 6. Safe Error Handling

Technical errors and user-facing errors are deliberately separated.

Technical Error
|
v
Developer Diagnostics

AppError
|
v
Safe User-Facing Message

Raw Axios errors, backend diagnostics, authentication headers, tokens, passwords, and other sensitive information must not be exposed through user-facing error messages.

## 7. Unexpected React Errors

Unexpected React rendering errors are handled through the application Error Boundary.

The intended application structure is:

App
|
v
ErrorBoundary
|
v
AppProviders
|
v
RootNavigator

The Error Boundary provides a minimal recovery UI.

The fallback UI contains:

Something went wrong.

An unexpected error occurred. Please try again.

Try Again

The Error Boundary remains independent of:

- Redux
- TanStack Query
- Axios
- Navigation
- Authentication
- Feature-specific UI

## 8. Authentication Readiness

Authentication failures are represented without implementing authentication behavior inside the shared error layer.

The intended future flow is:

API
|
v
401
|
v
ApiError
|
v
AUTHENTICATION AppError
|
v
Authentication Infrastructure
|
v
Session Handling
|
v
Navigation Reacts

Logout, token refresh, session clearing, and authentication navigation remain outside the shared error-handling infrastructure.

## 9. Validation Readiness

The error model supports structured backend validation details.

Example:

details
|
+-- email
|
+-- password
|
+-- amount
|
+-- category

The shared error layer does not implement forms.

Feature-level forms can later extract field-specific validation errors from structured error details.

## 10. Error Logging and Security

Development logging may provide diagnostic information.

Production behavior must remain safe.

The error system must never log:

- Passwords
- Access tokens
- Authorization headers
- Sensitive financial information
- Other sensitive user information

Error messages presented to users must also avoid exposing sensitive technical or backend information.

## 11. Architecture Principles

The central architecture is:

Axios
|
v
ApiError
|
v
AppError
|
v
Feature / UI

Each layer has a clear responsibility.

This separation prevents:

- Axios dependencies from spreading into features
- Backend error formats from leaking into UI
- Navigation from becoming coupled to error infrastructure
- Authentication behavior from being implemented in the API layer
- Sensitive technical information from being exposed to users

## 12. Future Extensibility

The architecture is designed so future features can be added without rewriting the existing API infrastructure.

Future work may include:

- Authentication and session management
- Token refresh
- Feature-specific validation
- Monitoring and error reporting
- Additional error categories
- More detailed recovery behavior
- Feature-specific error presentation

## 13. Summary

VanTrack follows a layered error-handling architecture.

The API layer converts technical Axios failures into ApiError.

The shared error layer converts ApiError into AppError and provides safe user-facing messages.

TanStack Query exposes application-level errors to queries and mutations.

Features and UI consume AppError without depending directly on Axios.

Navigation and authentication remain outside the shared error infrastructure.

The resulting architecture is centralized, predictable, secure, and ready for future feature development.
