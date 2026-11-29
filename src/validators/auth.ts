import { z } from 'zod';

export const usernameSchema = z
  .string()
  .trim()
  .min(3, 'username must be at least 3 characters')
  .max(30, 'username must be at most 30 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'username may contain only letters, digits and underscores');

export const passwordSchema = z
  .string()
  .min(8, 'password must be at least 8 characters')
  .max(128, 'password must be at most 128 characters');

const emailSchema = z.string().trim().toLowerCase().email('Invalid email format');

export const signupSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  fullName: z.string().trim().min(1, 'fullName is required'),
  institution: z.string().trim().min(1, 'institution is required'),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'password is required'),
});
