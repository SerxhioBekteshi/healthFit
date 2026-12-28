import path from 'node:path';

const port = Number(process.env.PORT ?? 4000);

// Number of reverse proxies in front of the API (0 means none); needed to see the real client IP.
const trustProxy = Number(process.env.TRUST_PROXY ?? 0);

const platformDomain = (process.env.PLATFORM_DOMAIN ?? 'localhost')
  .trim()
  .toLowerCase();
const graceDays = Number(process.env.SUBSCRIPTION_GRACE_DAYS ?? 7);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port,
  trustProxy:
    Number.isInteger(trustProxy) && trustProxy > 0 ? trustProxy : false,
  rateLimit: {
    // Wrong sign-in attempts per IP in 15 minutes.
    loginMax: Number(process.env.RATE_LIMIT_LOGIN_MAX ?? 10),
    // Sign-up requests per IP in an hour.
    signupMax: Number(process.env.RATE_LIMIT_SIGNUP_MAX ?? 5),
    // Invite link lookups and uses per IP in 15 minutes (stops guessing tokens).
    inviteMax: Number(process.env.RATE_LIMIT_INVITE_MAX ?? 30),
    // Member sign-up steps (email lookup, register, claim) per IP in 15 minutes.
    memberSignupMax: Number(process.env.RATE_LIMIT_MEMBER_SIGNUP_MAX ?? 20),
    // Gym branding lookups (one per sign-in page load) per IP in 15 minutes.
    brandingMax: Number(process.env.RATE_LIMIT_BRANDING_MAX ?? 120),
  },
  // Uploaded gym photos; relative paths resolve from the backend working directory.
  uploadsDir: path.resolve(process.env.UPLOADS_DIR ?? 'uploads'),
  // Outgoing email (sign-up codes, client invites, approval notices). Real sending is OFF unless
  // MAIL_ENABLED=true: otherwise development only logs the mail, and production refuses to send.
  mail: {
    enabled: process.env.MAIL_ENABLED === 'true',
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.MAIL_FROM ?? 'HealthFIT <no-reply@healthfit.app>',
    // Domains that never get mail (comma-separated), on top of the reserved .test/.example/.invalid/.localhost.
    skipDomains: (
      process.env.MAIL_SKIP_DOMAINS ??
      'test.com,example.com,example.net,example.org'
    )
      .split(',')
      .map((domain) => domain.trim().toLowerCase())
      .filter(Boolean),
  },
  // Origins allowed to call the API with credentials (web SPA); mobile does not need CORS.
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  // Where the web app lives; emailed sign-in and invite links start with it.
  webOrigin: (
    process.env.WEB_ORIGIN ??
    process.env.CORS_ORIGINS?.split(',')[0]?.trim() ??
    'http://localhost:5173'
  ).replace(/\/+$/, ''),
  authUrl: process.env.BETTER_AUTH_URL ?? `http://localhost:${port}`,
  // Domain the gyms' subdomains live under (alpha.<platformDomain>). `*.localhost` works in development.
  platformDomain: platformDomain,
  // Host a gym points its own domain's CNAME record at.
  customDomainTarget: (
    process.env.CUSTOM_DOMAIN_TARGET ?? `cname.${platformDomain}`
  ).toLowerCase(),
  // Days after the due date before an unpaid gym is closed.
  subscriptionGraceDays:
    Number.isInteger(graceDays) && graceDays >= 0 ? graceDays : 7,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  // Whether the server closes unpaid gyms by itself (every few hours); on by default in production.
  autoSuspendUnpaid:
    (process.env.AUTO_SUSPEND_UNPAID ??
      String((process.env.NODE_ENV ?? 'development') === 'production')) ===
    'true',
};
