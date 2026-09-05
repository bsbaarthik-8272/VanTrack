# VanTrack UI Component Architecture

## Purpose

VanTrack uses a reusable shared UI component foundation so application screens can be assembled from consistent, tested building blocks.

Shared components live under:

```text
src/shared/components/
```

Feature-specific UI and business logic remain inside their respective feature modules.

## Architecture

```text
src/
├── shared/
│   ├── components/
│   │   ├── buttons/
│   │   ├── cards/
│   │   ├── divider/
│   │   ├── feedback/
│   │   ├── forms/
│   │   ├── header/
│   │   ├── icons/
│   │   ├── inputs/
│   │   ├── loaders/
│   │   ├── modals/
│   │   ├── screen/
│   │   └── text/
│   ├── errors/
│   └── theme/
└── features/
    ├── auth/
    ├── ...
    └── ...
```

## Shared Components

The shared UI foundation provides reusable components including:

| Component          | Responsibility                                           |
| ------------------ | -------------------------------------------------------- |
| `AppText`          | Theme-based typography                                   |
| `AppButton`        | Primary, secondary, outline, text and danger actions     |
| `AppInput`         | Reusable labelled and validated text input               |
| `AppCard`          | Themed surface/card container                            |
| `AppScreen`        | Safe-area-aware screen container with optional scrolling |
| `AppHeader`        | Reusable title, subtitle and navigation/action header    |
| `AppIcon`          | Icon-library abstraction                                 |
| `AppDivider`       | Theme-aware divider                                      |
| `LoadingIndicator` | Reusable loading indicator                               |
| `LoadingScreen`    | Full-screen loading presentation                         |
| `AppEmptyState`    | Empty-content presentation with optional action          |
| `AppErrorState`    | Normalized user-facing error presentation with retry     |
| `AppFormField`     | React Hook Form field integration pattern                |
| `AppModal`         | Reusable modal foundation                                |

## Component Responsibilities

Shared components should remain generic and presentation-focused.

They may:

- Consume theme tokens through `useTheme()`.
- Expose reusable props.
- Provide accessibility properties.
- Handle presentation states such as disabled, loading, error and empty states.
- Compose other shared components.

They should not:

- Contain feature-specific business rules.
- Call feature APIs directly.
- Depend on a specific screen's workflow.
- Hardcode design values that already exist in the theme.

## Feature Components

Feature-specific components remain inside their feature directory.

For example:

```text
src/features/auth/
├── components/
├── hooks/
├── screens/
├── services/
└── ...
```

A feature screen may compose shared components:

```tsx
<AppScreen>
  <AppHeader title="Login" />
  <AppInput label="Email" />
  <AppButton onPress={handleSubmit}>Sign In</AppButton>
</AppScreen>
```

The shared components provide the UI foundation while the feature owns the business behavior.

## Theme Integration

All shared components use the existing FE-006 theme system.

The preferred styling pattern is:

```tsx
const { theme } = useTheme();

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
});
```

Avoid:

- Hardcoded colors.
- Arbitrary spacing values.
- Random border radii.
- Unmanaged shadows/elevation.
- NativeWind/Tailwind styling for shared components.
- Large collections of inline design values.

This keeps the UI consistent and allows light/dark theme changes to propagate through shared components.

## Forms and Validation

Form components follow this flow:

```text
React Hook Form
      ↓
Shared AppFormField / AppInput
      ↓
Zod validation
      ↓
Validation error
      ↓
User-facing field error
```

React Hook Form manages form state while Zod provides schema validation.

Shared inputs remain independent of any particular feature form.

See:

`docs/react-hook-form-integration.md`

for the detailed integration pattern.

## Error Presentation

Application and API errors are normalized by the FE-010 error-handling foundation.

Shared error UI consumes the normalized user-facing error rather than implementing feature-specific error parsing.

The presentation flow is:

```text
API / Application Error
        ↓
FE-010 Error Normalization
        ↓
UserFacingError
        ↓
AppErrorState
```

This keeps error presentation consistent across screens.

## Accessibility

Shared interactive components provide accessibility foundations such as:

- `accessibilityRole`
- `accessibilityLabel`
- `accessibilityState`

Accessibility should be included at the shared-component level whenever the component has a clear semantic role.

Examples include:

- Buttons exposing a button role.
- Disabled/loading buttons exposing state.
- Inputs exposing useful labels.
- Loading indicators exposing progress semantics.
- Icons receiving labels when they communicate information independently.

## Testing

Critical shared components are covered by unit/component tests.

The FE-012 foundation includes tests covering important behavior such as:

- Button press handling.
- Disabled button behavior.
- Loading button state.
- Input value changes.
- Input error presentation.
- Component rendering and state behavior.

Shared components should retain focused tests when their behavior changes.

## Import Convention

Shared components are exposed through the shared component barrel where appropriate:

```tsx
import { AppButton, AppCard, AppInput, AppScreen, AppText } from '../shared/components';
```

This provides a stable import surface for consumers.

## Design Principles

The shared UI foundation follows these principles:

1. **Reusable** — components should work across multiple features.
2. **Generic** — shared components should not contain business logic.
3. **Theme-driven** — design values come from FE-006 tokens.
4. **Accessible** — common accessibility behavior is built into reusable components.
5. **Tested** — critical interactive and stateful behavior is covered by tests.
6. **Composable** — components can be combined to build complete screens.
7. **Feature-independent** — feature modules own domain behavior and workflows.
8. **Consistent** — shared components provide one visual and behavioral foundation.

## Adding a New Shared Component

Before adding a component to `src/shared/components/`:

1. Confirm that the UI pattern is reused or expected to be reused.
2. Keep the API generic and presentation-focused.
3. Consume existing theme tokens through `useTheme()`.
4. Add accessibility behavior where appropriate.
5. Add tests for critical behavior and states.
6. Export the component through the appropriate barrel file.
7. Avoid introducing feature-specific dependencies.

## Summary

The VanTrack UI architecture separates reusable presentation primitives from feature-specific behavior.

The shared component layer provides consistent:

- Typography
- Actions
- Inputs
- Cards
- Screens
- Headers
- Icons
- Dividers
- Loading states
- Empty states
- Error states
- Form integration
- Accessibility

Feature modules compose these building blocks while retaining ownership of business logic and domain-specific workflows.
