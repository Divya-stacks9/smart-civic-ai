import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signUpSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['citizen', 'authority']),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  avatarUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

export const complaintSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title is too long'),
  category: z.enum([
    'Road Damage',
    'Garbage',
    'Street Light',
    'Water Leakage',
    'Drainage',
    'Electricity',
    'Other',
  ]),
  description: z
    .string()
    .min(10, 'Please describe the issue in at least 10 characters')
    .max(2000, 'Description is too long'),
  address: z
    .string()
    .min(5, 'Enter a specific address or location'),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  priority: z.enum(['Low', 'Medium', 'High']),
});

export type ProfileForm = z.infer<typeof profileSchema>;
export type ComplaintForm = z.infer<typeof complaintSchema>;

export type SignInForm = z.infer<typeof signInSchema>;
export type SignUpForm = z.infer<typeof signUpSchema>;
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
