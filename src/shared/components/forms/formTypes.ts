import type { Control, FieldValues, Path, UseFormRegister } from 'react-hook-form';

/**
 * Common React Hook Form configuration for a shared form field.
 *
 * The shared UI components remain independent of React Hook Form.
 * These types are used only by form integration components/helpers.
 */
export interface AppFormFieldConfig<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  register: UseFormRegister<TFieldValues>;
}
