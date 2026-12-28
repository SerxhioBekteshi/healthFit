import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { FormTextField } from '@/components/ui/FormTextField';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useRequestPasswordReset, useResetPassword } from '@/hooks/auth';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import {
  requestPasswordResetSchema,
  resetPasswordSchema,
  type RequestPasswordResetValues,
  type ResetPasswordValues,
} from '@gym/shared/validation/password-resets';

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: { flexGrow: 1, justifyContent: 'center', gap: theme.spacing.lg },
    form: { gap: theme.spacing.md },
    link: { alignItems: 'center', paddingVertical: theme.spacing.sm },
  });

export default function ForgotPasswordScreen(): React.ReactElement {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [complete, setComplete] = useState(false);
  const requestCode = useRequestPasswordReset();
  const resetPassword = useResetPassword();
  const requestForm = useForm<RequestPasswordResetValues>({
    resolver: zodResolver(requestPasswordResetSchema),
    defaultValues: { email: '' },
  });
  const resetForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: '', code: '', newPassword: '', confirmPassword: '' },
  });

  const askForCode = (values: RequestPasswordResetValues): void => {
    requestCode.mutate(values, {
      onSuccess: () => {
        resetForm.setValue('email', values.email.trim().toLowerCase());
        setSent(true);
      },
    });
  };
  const submitReset = (values: ResetPasswordValues): void => {
    resetPassword.mutate(values, { onSuccess: () => setComplete(true) });
  };

  return (
    <Screen edges={['bottom']} contentStyle={styles.content}>
      <Text variant="title">{t('Reset your password')}</Text>
      {complete ? (
        <View style={styles.form}>
          <Text variant="body" tone="muted">{t('Password reset. You can sign in now.')}</Text>
          <Button label={t('Back to sign in')} onPress={() => router.dismissTo('/sign-in')} fullWidth />
        </View>
      ) : sent ? (
        <View style={styles.form}>
          <Text variant="body" tone="muted">
            {t('If an account exists, a reset code has been sent. It expires in 10 minutes.')}
          </Text>
          <FormTextField control={resetForm.control} name="code"
            label={t('Six-digit code')} keyboardType="number-pad"
            autoComplete="one-time-code" maxLength={6} />
          <FormTextField control={resetForm.control} name="newPassword"
            label={t('New password')} secureTextEntry autoComplete="new-password" />
          <FormTextField control={resetForm.control} name="confirmPassword"
            label={t('Confirm new password')} secureTextEntry autoComplete="new-password" />
          {resetPassword.error ? <Banner tone="danger" message={resetPassword.error.message} /> : null}
          <Button label={t('Reset password')}
            onPress={() => void resetForm.handleSubmit(submitReset)()}
            loading={resetPassword.isPending} fullWidth />
          <Pressable accessibilityRole="button" disabled={requestCode.isPending}
            style={styles.link}
            onPress={() => requestCode.mutate({ email: resetForm.getValues('email') })}>
            <Text variant="body" tone="accent">{t('Send a new code')}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.link}
            onPress={() => { requestCode.reset(); resetPassword.reset(); setSent(false); }}>
            <Text variant="body" tone="accent">{t('Change email')}</Text>
          </Pressable>
          {requestCode.error ? <Banner tone="danger" message={requestCode.error.message} /> : null}
        </View>
      ) : (
        <View style={styles.form}>
          <Text variant="body" tone="muted">
            {t('Enter your email to receive a password reset code.')}
          </Text>
          <FormTextField control={requestForm.control} name="email" label={t('Email')}
            keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
          {requestCode.error ? <Banner tone="danger" message={requestCode.error.message} /> : null}
          <Button label={t('Send reset code')}
            onPress={() => void requestForm.handleSubmit(askForCode)()}
            loading={requestCode.isPending} fullWidth />
        </View>
      )}
      {!complete ? (
        <Pressable accessibilityRole="link" style={styles.link}
          onPress={() => router.dismissTo('/sign-in')}>
          <Text variant="body" tone="accent">{t('Back to sign in')}</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}
