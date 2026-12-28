import { z } from 'zod';
import { loginSchema } from '../auth';
import { changePasswordSchema } from '../change-password';

export const requestPasswordResetSchema = loginSchema.pick({ email: true });

export const resetPasswordSchema = z
  .object({
    email: loginSchema.shape.email,
    code: z.string().regex(/^\d{6}$/, 'Enter the six-digit code.'),
    newPassword: changePasswordSchema.shape.newPassword,
    confirmPassword: z.string().min(1, 'Please confirm the new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Confirmation must match the new password.',
    path: ['confirmPassword'],
  });

export type RequestPasswordResetValues = z.infer<typeof requestPasswordResetSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
