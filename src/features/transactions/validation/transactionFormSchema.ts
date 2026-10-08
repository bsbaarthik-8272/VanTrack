import { z } from 'zod';

import type { TransactionType } from '../types';

const amountPattern = /^\d+(?:\.\d{1,2})?$/;

const amountSchema = z
  .string()
  .trim()
  .min(1, 'Amount is required.')
  .regex(amountPattern, 'Enter a valid amount with up to 2 decimal places.')
  .refine((value) => Number(value) > 0, {
    message: 'Amount must be greater than zero.',
  });

const merchantSchema = z
  .string()
  .trim()
  .min(1, 'Merchant is required.')
  .max(255, 'Merchant must be 255 characters or less.');

const categorySchema = z.string().trim().min(1, 'Category is required.');

const transactionTypeSchema = z.custom<TransactionType>(
  (value) => value === 'INCOME' || value === 'EXPENSE',
  {
    message: 'Transaction type is required.',
  },
);

const transactionDateSchema = z
  .string()
  .trim()
  .min(1, 'Transaction date is required.')
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Please select a valid transaction date.',
  });

const sourceSchema = z.string().trim().min(1, 'Source is required.');

export const createTransactionFormSchema = z.object({
  amount: amountSchema,
  merchant: merchantSchema,
  category: categorySchema,
  transactionType: transactionTypeSchema,
  transactionDate: transactionDateSchema,
  source: sourceSchema,
});

export const editTransactionFormSchema = z.object({
  amount: amountSchema,
  merchant: merchantSchema,
  category: categorySchema,
  transactionType: transactionTypeSchema,
  transactionDate: transactionDateSchema,
});

export type CreateTransactionFormSchema = z.infer<typeof createTransactionFormSchema>;

export type EditTransactionFormSchema = z.infer<typeof editTransactionFormSchema>;
