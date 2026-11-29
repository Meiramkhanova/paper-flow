import { z } from 'zod';
import { passwordSchema, usernameSchema } from './auth';

export const updateUsernameSchema = z.object({
  username: usernameSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'currentPassword is required'),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'newPassword must differ from currentPassword',
    path: ['newPassword'],
  });
