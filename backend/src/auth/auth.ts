import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { bearer, emailOTP } from 'better-auth/plugins';
import { env } from '@/config/env';
import { prisma } from '@/db/client';
import { isTrustedWebOrigin } from '@/tenant/origins';
import { myGymService } from '@/services/my-gyms';
import { sendMail } from '@/mail';

export const auth = betterAuth({
  baseURL: env.authUrl,
  // The listed origins plus the gym address the request itself comes from (subdomain or own domain).
  trustedOrigins: async (request) => {
    const origin = request?.headers.get('origin');
    if (!origin) return env.corsOrigins;
    // Expo Go sends `exp://<computer-ip>:8081` as Origin; only in development.
    if (env.nodeEnv !== 'production' && origin.startsWith('exp://')) {
      return [...env.corsOrigins, origin];
    }
    return (await isTrustedWebOrigin(origin))
      ? [...env.corsOrigins, origin]
      : env.corsOrigins;
  },
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    // Accounts are created by gym/platform admins, never by self sign-up.
    disableSignUp: true,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'client',
        input: false,
      },
      gymId: { type: 'string', required: false, input: false },
    },
  },
  // Web uses the session cookie; mobile reads `set-auth-token` and sends `Authorization: Bearer`.
  plugins: [
    bearer(),
    emailOTP({
      disableSignUp: true,
      storeOTP: 'hashed',
      expiresIn: 600,
      allowedAttempts: 5,
      generateOTP: ({ type }) =>
        type === 'forget-password' && env.nodeEnv !== 'production'
          ? '111111'
          : undefined,
      sendVerificationOTP: async ({ email, otp, type }) => {
        if (type !== 'forget-password') {
          throw new Error('Email OTP is only enabled for password resets.');
        }
        await sendMail({
          to: email,
          subject: 'Reset your HealthFIT password',
          text: `Your HealthFIT password reset code is ${otp}. It expires in 10 minutes. If you did not ask for it, ignore this message.`,
        });
      },
    }),
  ],
  databaseHooks: {
    session: {
      create: {
        // A member with several gyms starts in their primary one. Never blocks the sign-in.
        before: async (session) => {
          try {
            await myGymService.activatePrimary(prisma, session.userId);
          } catch (error) {
            console.warn('[auth] could not select the primary gym', error);
          }
        },
      },
    },
  },
});
