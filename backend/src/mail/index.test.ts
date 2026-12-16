import { describe, expect, it } from 'vitest';
import { isUndeliverable } from '@/mail';

describe('isUndeliverable', () => {
  it('skips test addresses so they never bounce back to the sender', () => {
    for (const address of [
      'mira@test.com',
      'Mira@TEST.com',
      'a@example.com',
      'a@club.example.org',
      'a@gym.test',
      'a@mail.localhost',
    ]) {
      expect(isUndeliverable(address), address).toBe(true);
    }
  });

  it('keeps real addresses', () => {
    for (const address of [
      'mira@gmail.com',
      'ana@alpha-gym.al',
      'a@attest.com',
    ]) {
      expect(isUndeliverable(address), address).toBe(false);
    }
  });
});
