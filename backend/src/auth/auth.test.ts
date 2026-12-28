import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { auth } from '@/auth/auth';
import { env } from '@/config/env';
import { prisma } from '@/db/client';
import { sendMail } from '@/mail';

vi.mock('@/mail', () => ({ sendMail: vi.fn().mockResolvedValue(undefined) }));

let email: string;
let userId: string;

const post = (path: string, body: Record<string, string>) =>
  auth.handler(new Request(new URL(`/api/auth/${path}`, env.authUrl), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }));

const requestCode = (address = email) =>
  post('email-otp/request-password-reset', { email: address });
const reset = (otp: string) =>
  post('email-otp/reset-password', {
    email,
    otp,
    password: 'NewPassword123!',
  });

beforeEach(async () => {
  expect(env.nodeEnv).toBe('test');
  vi.mocked(sendMail).mockClear();
  email = `reset-${randomUUID()}@example.test`;
  const user = await prisma.user.create({
    data: {
      name: 'Reset Test',
      email,
      emailVerified: true,
    },
  });
  userId = user.id;
  await prisma.account.create({
    data: {
      userId,
      accountId: userId,
      providerId: 'credential',
      password: await hashPassword('OldPassword123!'),
    },
  });
  await prisma.session.create({
    data: {
      userId,
      token: randomUUID(),
      expiresAt: new Date(Date.now() + 60_000),
    },
  });
});

afterEach(async () => {
  await prisma.verification.deleteMany({
    where: { identifier: `forget-password-otp-${email}` },
  });
  await prisma.user.delete({ where: { id: userId } });
});

describe('password reset', () => {
  it('does not disclose unknown accounts and stores codes hashed', async () => {
    const unknown = await requestCode(`unknown-${randomUUID()}@example.test`);
    const known = await requestCode();
    expect(unknown.status).toBe(200);
    expect(await unknown.json()).toEqual(await known.json());
    expect(vi.mocked(sendMail)).toHaveBeenCalledOnce();
    expect(vi.mocked(sendMail)).toHaveBeenCalledWith(
      expect.objectContaining({ to: email, text: expect.stringContaining('111111') })
    );
    const stored = await prisma.verification.findFirstOrThrow({
      where: { identifier: `forget-password-otp-${email}` },
    });
    expect(stored.value).not.toContain('111111');
    expect(stored.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('rejects invalid codes, changes the credential, revokes sessions and prevents replay', async () => {
    expect((await requestCode()).status).toBe(200);
    expect((await reset('000000')).status).toBe(400);
    expect((await reset('111111')).status).toBe(200);
    const account = await prisma.account.findFirstOrThrow({
      where: { userId, providerId: 'credential' },
    });
    expect(await verifyPassword({ hash: account.password ?? '', password: 'NewPassword123!' })).toBe(true);
    expect(await verifyPassword({ hash: account.password ?? '', password: 'OldPassword123!' })).toBe(false);
    expect(await prisma.session.count({ where: { userId } })).toBe(0);
    expect((await reset('111111')).status).toBe(400);
    expect((await post('sign-in/email', { email, password: 'OldPassword123!' })).status).not.toBe(200);
    expect((await post('sign-in/email', { email, password: 'NewPassword123!' })).status).toBe(200);
  });

  it('rejects expired codes and limits incorrect attempts', async () => {
    await requestCode();
    await prisma.verification.updateMany({
      where: { identifier: `forget-password-otp-${email}` },
      data: { expiresAt: new Date(Date.now() - 1_000) },
    });
    expect((await reset('111111')).status).toBe(400);

    await requestCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      expect((await reset('000000')).status).toBe(400);
    }
    expect((await reset('111111')).status).toBe(403);
  });
});
