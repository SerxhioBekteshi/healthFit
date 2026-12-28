import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { Alert } from '@/components/ui/Alert';
import { BrandMark } from '@/components/ui/BrandMark';
import { BrandName } from '@/components/ui/BrandName';
import { Button } from '@/components/ui/Button';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { t } from '@/i18n';
import { authClient } from '@/services/auth';
import {
  requestPasswordResetSchema,
  resetPasswordSchema,
  type RequestPasswordResetValues,
  type ResetPasswordValues,
} from '@gym/shared/validation/password-resets';

export const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [complete, setComplete] = useState(false);
  const requestForm = useForm<RequestPasswordResetValues>({
    resolver: zodResolver(requestPasswordResetSchema),
    defaultValues: { email: '' },
  });
  const resetForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: '', code: '', newPassword: '', confirmPassword: '' },
  });

  const requestCode = useMutation({
    meta: { success: 'If an account exists, a reset code has been sent.' },
    mutationFn: async ({ email }: RequestPasswordResetValues) => {
      const normalized = email.trim().toLowerCase();
      const result = await authClient.emailOtp.requestPasswordReset({ email: normalized });
      if (result.error) {
        throw new Error(
          result.error.status === 429 || result.error.status === 403
            ? t('Too many attempts. Please try again later.')
            : result.error.message || t('Could not send a reset code. Please try again.')
        );
      }
      return normalized;
    },
    onSuccess: (email) => {
      resetForm.setValue('email', email);
      setSent(true);
    },
  });

  const resetPassword = useMutation({
    meta: { success: 'Password reset. You can sign in now.' },
    mutationFn: async (values: ResetPasswordValues) => {
      const result = await authClient.emailOtp.resetPassword({
        email: values.email,
        otp: values.code,
        password: values.newPassword,
      });
      if (result.error) {
        throw new Error(
          result.error.status === 429 || result.error.status === 403
            ? t('Too many attempts. Please try again later.')
            : result.error.status === 400
              ? t('The code is wrong or has expired.')
              : result.error.message || t('Could not reset password. Please try again.')
        );
      }
    },
    onSuccess: () => setComplete(true),
  });

  return (
    <div className="app-shell flex min-h-screen items-center justify-center bg-ink px-5 py-12 text-bone">
      <div className="absolute right-5 top-5 flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle variant="icon" />
      </div>
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-panel p-6 shadow-sm sm:p-8">
        <Link to="/" className="mb-8 inline-flex items-center gap-2">
          <BrandMark className="h-7 w-7" />
          <BrandName className="text-base" />
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{t('Reset your password')}</h1>
        {complete ? (
          <div className="mt-5 space-y-5">
            <p className="text-sm text-bone/65">{t('Password reset. You can sign in now.')}</p>
            <Link to="/login" className="inline-block text-sm font-medium text-signal hover:underline">
              {t('Back to sign in')}
            </Link>
          </div>
        ) : sent ? (
          <form
            className="mt-5 space-y-4"
            noValidate
            onSubmit={resetForm.handleSubmit((values) => resetPassword.mutate(values))}
          >
            <p className="text-sm text-bone/65">
              {t('If an account exists, a reset code has been sent. It expires in 10 minutes.')}
            </p>
            <FormField id="resetCode" label={t('Six-digit code')} error={resetForm.formState.errors.code?.message}>
              <input id="resetCode" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                className={fieldInputClass} {...resetForm.register('code')} />
            </FormField>
            <FormField id="newPassword" label={t('New password')} error={resetForm.formState.errors.newPassword?.message}>
              <input id="newPassword" type="password" autoComplete="new-password"
                className={fieldInputClass} {...resetForm.register('newPassword')} />
            </FormField>
            <FormField id="confirmPassword" label={t('Confirm new password')} error={resetForm.formState.errors.confirmPassword?.message}>
              <input id="confirmPassword" type="password" autoComplete="new-password"
                className={fieldInputClass} {...resetForm.register('confirmPassword')} />
            </FormField>
            {resetPassword.error ? <Alert>{resetPassword.error.message}</Alert> : null}
            <Button type="submit" className="w-full" loading={resetPassword.isPending}>
              {t('Reset password')}
            </Button>
            <button type="button" disabled={requestCode.isPending}
              onClick={() => requestCode.mutate({ email: resetForm.getValues('email') })}
              className="text-sm font-medium text-signal hover:underline disabled:opacity-50">
              {t('Send a new code')}
            </button>
            <button type="button" onClick={() => { requestCode.reset(); resetPassword.reset(); setSent(false); }}
              className="ml-5 text-sm font-medium text-bone/65 hover:text-bone">
              {t('Change email')}
            </button>
            {requestCode.error ? <Alert>{requestCode.error.message}</Alert> : null}
          </form>
        ) : (
          <form
            className="mt-5 space-y-5"
            noValidate
            onSubmit={requestForm.handleSubmit((values) => requestCode.mutate(values))}
          >
            <p className="text-sm text-bone/65">{t('Enter your email to receive a password reset code.')}</p>
            <FormField id="resetEmail" label={t('Email')} error={requestForm.formState.errors.email?.message}>
              <input id="resetEmail" type="email" autoComplete="email" className={fieldInputClass}
                {...requestForm.register('email')} />
            </FormField>
            {requestCode.error ? <Alert>{requestCode.error.message}</Alert> : null}
            <Button type="submit" className="w-full" loading={requestCode.isPending}>
              {t('Send reset code')}
            </Button>
          </form>
        )}
        {!complete ? (
          <Link to="/login" className="mt-6 inline-block text-sm text-bone/60 hover:text-bone">
            {t('Back to sign in')}
          </Link>
        ) : null}
      </div>
    </div>
  );
};
