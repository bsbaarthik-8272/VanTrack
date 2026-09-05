# React Hook Form Integration Convention

## Purpose

VanTrack uses React Hook Form for form state management and Zod for
schema validation.

The shared UI components remain independent of React Hook Form.

The standard integration follows this pattern:

Zod schema
↓
zodResolver
↓
React Hook Form
↓
Controller
↓
AppFormField
↓
AppInput
↓
fieldState.error.message
↓
AppInput error

## Dependencies

The project uses:

- react-hook-form
- zod
- @hookform/resolvers

## Standard Form Setup

Feature-specific forms should create their own Zod schema and use
`zodResolver` when creating the React Hook Form instance.

Example:

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormValues = z.infer<typeof formSchema>;

const form = useForm<FormValues>({
  resolver: zodResolver(formSchema),
  defaultValues: {
    email: '',
    password: '',
  },
});
```

## Standard Field Pattern

React Native `TextInput` is controlled through `Controller`. Map the
controller field values directly to `AppInput`; do not add React Hook Form
props to shared UI components.

```tsx
import { Controller } from 'react-hook-form';

<Controller
  control={form.control}
  name="email"
  render={({ field: { onBlur, onChange, value }, fieldState: { error } }) => (
    <AppFormField>
      <AppInput
        label="Email"
        placeholder="you@example.com"
        value={value}
        onBlur={onBlur}
        onChangeText={onChange}
        error={error?.message}
        keyboardType="email-address"
        autoCapitalize="none"
      />
    </AppFormField>
  )}
/>;
```

Submit the form through `handleSubmit` and keep submission logic in the
owning feature:

```tsx
const onSubmit = (values: FormValues) => {
  // Call the feature mutation or service here.
};

<AppButton onPress={form.handleSubmit(onSubmit)}>Continue</AppButton>;
```

## Ownership Rules

- Feature forms own their Zod schema, `useForm` instance, controllers, and
  submission behavior.
- `AppFormField` owns only generic field layout.
- `AppInput` accepts standard controlled input props and a string error
  message; it does not import React Hook Form or Zod.
- Pass `fieldState.error?.message` to `AppInput.error`. Do not pass raw Zod,
  Axios, or backend error objects to UI components.
