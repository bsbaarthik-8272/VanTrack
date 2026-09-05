# Shared Component Styling Convention

## Purpose

Shared UI components must remain visually consistent, theme-aware, and free
from feature-specific styling decisions.

## Required Implementation Flow

Every shared component follows this flow:

```text
useTheme()
    ↓
theme tokens
    ↓
StyleSheet
    ↓
component render
```

Components read the active theme with `useTheme()` and define stable styles
with `StyleSheet.create` inside the component. This keeps light and dark theme
values available at render time.

## Token Rules

Use the existing theme tokens for all reusable visual values:

- `theme.colors` for backgrounds, borders, text, status, and overlays.
- `theme.spacing` for padding, margin, and component separation.
- `theme.typography` through `AppText` or a themed text style.
- `theme.radius` for rounded corners.
- `theme.shadows` for cross-platform shadow and Android elevation behavior.
- `theme.dimensions` for shared control dimensions.

Do not introduce hardcoded colors, spacing, typography values, shadow values,
or platform-specific elevation values in shared components.

## Dynamic Styles

Stable styles belong in `StyleSheet.create`. Inline or callback styles are
permitted only when a value depends on runtime state, such as a pressed,
disabled, loading, or variant state. Those dynamic values must still be derived
from theme tokens or native state, not arbitrary design values.

## Component Boundaries

Shared components must not use NativeWind, Tailwind, feature-specific theme
overrides, or screen business logic. Feature screens may compose shared
components and provide supported `style` overrides, but should not duplicate a
shared component's base visual rules.

## Review Checklist

Before adding or updating a shared component, verify that:

- `useTheme()` supplies all design tokens used by the component.
- Stable styles are defined with `StyleSheet.create`.
- Typography is provided by `AppText` or `theme.typography`.
- Dynamic styles are limited to runtime interaction or prop-driven state.
- The component contains no feature-specific copy, API behavior, or navigation
  logic.
