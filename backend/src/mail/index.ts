import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '@/config/env';
import { AppError } from '@/errors';

interface Mail {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

let transport: Transporter | null = null;

const smtp = (): Transporter => {
  transport ??= nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.port === 465,
    auth: env.mail.user
      ? { user: env.mail.user, pass: env.mail.pass }
      : undefined,
  });
  return transport;
};

// Addresses that can never receive mail (reserved test domains, RFC 2606, plus MAIL_SKIP_DOMAINS):
// sending would only bounce back "address not found" to the sender.
export const isUndeliverable = (address: string): boolean => {
  const domain = address.trim().toLowerCase().split('@').pop() ?? '';
  const tld = domain.split('.').pop() ?? '';
  return (
    ['test', 'example', 'invalid', 'localhost'].includes(tld) ||
    env.mail.skipDomains.some(
      (skipped) => domain === skipped || domain.endsWith(`.${skipped}`)
    )
  );
};

// Sends through SMTP only when MAIL_ENABLED=true and SMTP_HOST is set. Otherwise development only logs
// the mail (tests stay silent) and production fails loudly instead of pretending a message went out.
export const sendMail = async (mail: Mail): Promise<void> => {
  if (isUndeliverable(mail.to)) {
    if (env.nodeEnv !== 'test') {
      console.info(
        `[mail] SKIPPED (test address) to ${mail.to}: ${mail.subject}`
      );
    }
    return;
  }
  if (env.mail.enabled && env.mail.host) {
    await smtp().sendMail({ from: env.mail.from, ...mail });
    return;
  }
  if (env.nodeEnv === 'production') {
    throw new AppError(
      'Email is not available right now. Please try again later.',
      503,
      'EMAIL_UNAVAILABLE'
    );
  }
  if (env.nodeEnv !== 'test') {
    console.info(
      `[mail] NOT SENT (email sending is off; set MAIL_ENABLED=true and SMTP_HOST in backend/.env to send) to ${mail.to}: ${mail.subject}\n${mail.text}`
    );
  }
};
