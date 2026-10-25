# BE-022 — Gmail OAuth Mobile Callback and Connection Status Contract

**Type:** Backend / API / Security  
**Priority:** P0 — Blocks FE-022 Gmail Connection  
**Depends on:** Existing Gmail OAuth endpoints and Google Cloud OAuth configuration  
**Blocks:** FE-022 Gmail Connection frontend

## Problem

The current Gmail backend can create an authorization URL and receives Google's
callback, but it returns JSON to the browser at the backend callback URL. The
mobile application has no reliable completion signal and no authenticated
endpoint to retrieve the current Gmail connection state afterward.

Consequently, the frontend can neither safely confirm a successful connection
nor truthfully render its initial, resumed, disconnected, or revoked-access
states. FE-022 must not implement a guessed callback flow or report success
based only on a browser closing.

## Current verified behavior

- `GET /api/v1/gmail/auth-url` requires a VanTrack JWT and returns
  `{ "authorizationUrl": "..." }`.
- Google redirects to `GMAIL_REDIRECT_URI`, currently exemplified as
  `http://localhost:8080/api/v1/gmail/callback`.
- `GET /api/v1/gmail/callback?code=...&state=...` is public and returns
  `GmailConnectionResponse` JSON in the browser.
- OAuth state is a one-time, server-memory mapping from a random value to a
  user ID. It has no expiry and is lost on a process restart or unavailable to
  other instances.
- There is no `GET` endpoint for Gmail connection status.
- `DELETE /api/v1/gmail/disconnect` deletes the local connection record but
  does not revoke Google authorization.

## Goal

Provide a secure, documented backend contract that lets a mobile client:

1. start authorization while authenticated;
2. complete or cancel authorization without exposing OAuth codes or tokens to
   application logs, analytics, or navigation parameters;
3. return to VanTrack through an approved mobile completion mechanism; and
4. retrieve a backend-confirmed Gmail connection status at any time.

## Required API contract

### 1. Connection status

Add an authenticated endpoint:

```http
GET /api/v1/gmail/status
Authorization: Bearer <VanTrack JWT>
```

Successful connected response:

```json
{
  "connected": true,
  "emailAddress": "user@gmail.com",
  "connectedAt": "2026-10-18T10:30:00",
  "requiresReauthorization": false
}
```

Successful disconnected response:

```json
{
  "connected": false,
  "emailAddress": null,
  "connectedAt": null,
  "requiresReauthorization": false
}
```

Rules:

- Do not return access tokens, refresh tokens, authorization codes, or raw
  Gmail message content.
- `requiresReauthorization` must only be true when the backend has determined
  that stored Google credentials cannot be used and a new authorization is
  required.
- A newly authenticated user with no record is a normal disconnected `200`,
  not a `404` or `400`.

### 2. Browser completion and mobile return

The backend team must select and document one of these supported patterns.

#### Preferred: backend callback redirects to an app link

Google redirects to the registered HTTPS backend callback. The backend
validates the callback and then redirects the browser to a registered VanTrack
deep link or verified Android App Link, such as:

```text
vantrack://gmail/complete?result=success
vantrack://gmail/complete?result=cancelled
vantrack://gmail/complete?result=failed&reason=invalid_state
```

The redirect must contain no Google authorization code, OAuth state, access
token, refresh token, email address, or error description from Google. The
mobile app must call `GET /api/v1/gmail/status` after receiving the result.

#### Alternative: browser completion page plus app-resume refresh

The backend callback renders a safe HTML success/cancellation/failure page.
When VanTrack returns to the foreground, it refreshes `GET /api/v1/gmail/status`.
This option requires a product-approved instruction for returning to the app
and must be verified on physical Android devices. Browser closure is never a
success signal by itself.

The implementation must not make the mobile app directly invoke
`/api/v1/gmail/callback` or build callback URLs itself.

### 3. Callback outcomes

Support and document these backend-owned outcomes:

| Google/backend outcome                       | Required behavior                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Successful code and valid state              | Persist connection, then return the safe success completion outcome.                       |
| Consent denied / `access_denied`             | Return safe cancelled outcome; do not mark connected.                                      |
| Missing or malformed callback fields         | Return safe failed outcome; do not mark connected.                                         |
| Invalid, expired, consumed, or unknown state | Return safe failed outcome; do not exchange the code or mark connected.                    |
| Google token exchange failure                | Return safe failed outcome; do not mark connected.                                         |
| Duplicate callback                           | Idempotently return a non-success/duplicate-safe outcome; do not create duplicate records. |
| Backend failure                              | Return safe failed outcome and preserve truthful stored status.                            |

For API consumers, error bodies should keep the established shape:

```json
{
  "status": 400,
  "message": "Safe user-appropriate message",
  "code": "GMAIL_OAUTH_INVALID_STATE"
}
```

Use stable machine-readable codes where the frontend needs behavior-specific
handling. Do not pass raw provider error descriptions to the mobile client.

## OAuth state requirements

- Generate at least 256 bits of cryptographically secure randomness.
- Associate state with the authenticated VanTrack user when auth is initiated.
- Store it in durable/shared storage suitable for the deployed topology.
- Apply a short, explicit expiry (recommended: 10 minutes).
- Validate and consume state before authorization-code exchange.
- Guarantee one-time use atomically.
- Remove expired entries through TTL or scheduled cleanup.
- Never expose state in mobile analytics, application logs, or completion deep
  links.

## Token and disconnect requirements

- Keep Google access and refresh tokens server-side only.
- Classify token refresh/revocation failures into the documented
  reauthorization status rather than returning an undifferentiated server
  error.
- Confirm the product decision for disconnect:
  - local VanTrack disconnection only; or
  - local disconnection plus Google token revocation.
- The endpoint documentation and UI wording must match the chosen behavior.

## Implementation tasks

1. Confirm the deployed `GMAIL_REDIRECT_URI` and matching Google Cloud Console
   registration for each environment. Do not record client secrets in source
   control or ticket comments.
2. Choose the approved mobile return pattern and document the exact deep-link
   or App Link contract, including Android manifest and asset-links ownership
   if applicable.
3. Add `GET /api/v1/gmail/status`, its DTO, service method, authorization rule,
   and OpenAPI documentation.
4. Replace the in-memory OAuth-state map with expiring durable/shared storage,
   or formally constrain deployment to one instance and still add expiry and
   cleanup.
5. Change callback processing to validate and atomically consume state before
   exchanging the Google code.
6. Accept Google cancellation/error callback parameters and implement safe,
   documented callback outcomes.
7. Change callback output from raw JSON-in-browser to the chosen safe return
   mechanism. Never include code, state, tokens, or email address in the
   mobile return URL.
8. Define stable Gmail OAuth error codes and map errors through the existing
   API error response structure.
9. Add explicit revoked/expired token handling and expose it through status as
   `requiresReauthorization` when applicable.
10. Confirm and implement the intended Google-token revocation behavior for
    disconnect.
11. Add unit, controller, service, integration, and security tests.
12. Validate the full flow against the real Google OAuth configuration on a
    physical Android device with app cold start, background/resume, denial,
    duplicate callback, state expiry, and revoked-access scenarios.

## Acceptance criteria

- An authenticated mobile client can retrieve backend-confirmed Gmail status.
- Google callback ownership, exact redirect URI, and mobile return mechanism
  are documented and verified in the deployed environment.
- The frontend never handles OAuth codes, OAuth state, or Google tokens.
- State is high entropy, user-bound, expiring, durable/shared as required,
  atomically one-time-use, and validated before code exchange.
- Success, cancellation, invalid/expired state, duplicate callbacks, Google
  failure, and backend failure produce documented, safe outcomes.
- Disconnect behavior is explicitly defined and accurately represented.
- Revoked/expired access can be distinguished from an ordinary disconnected
  state.
- No credentials, authorization codes, tokens, email contents, or provider
  error payloads appear in client-facing URLs, logs, analytics, or API DTOs.
- Automated tests and physical Android verification pass.
- FE-022 can use the documented contract without callback guesses.

## Out of scope

- Changes to Gmail message parsing, bank-sender selection, or transaction
  extraction logic.
- Frontend screen implementation and Figma work.
- Adding Gmail scopes beyond the existing approved scope without a separate
  security/product review.
