import { describe, expect, it } from 'vitest';
import { normalizeHost, subdomainOf } from '@/utils/hosts';

describe('hosts', () => {
  it('normalizes a host name and rejects anything that is not one', () => {
    expect(normalizeHost(' Alpha.HealthFit.com:5173 ')).toBe(
      'alpha.healthfit.com'
    );
    expect(normalizeHost('alpha.healthfit.com.')).toBe('alpha.healthfit.com');
    for (const bad of [
      '',
      'a b.com',
      'http://x.com',
      'x.com/path',
      'x_y.com',
    ]) {
      expect(normalizeHost(bad), bad).toBeNull();
    }
  });

  it('reads the single label in front of the platform domain', () => {
    expect(subdomainOf('alpha.healthfit.com', 'healthfit.com')).toBe('alpha');
    expect(subdomainOf('healthfit.com', 'healthfit.com')).toBeNull();
    expect(subdomainOf('a.b.healthfit.com', 'healthfit.com')).toBeNull();
    expect(subdomainOf('alpha.other.com', 'healthfit.com')).toBeNull();
    expect(subdomainOf('evilhealthfit.com', 'healthfit.com')).toBeNull();
  });
});
