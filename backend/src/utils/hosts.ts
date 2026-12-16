// Lower-cased host name without port or trailing dot; null when it is not a valid DNS name.
export const normalizeHost = (value: string): string | null => {
  const host = value
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');
  return host.length <= 253 && /^([a-z0-9-]+\.)*[a-z0-9-]+$/.test(host)
    ? host
    : null;
};

// The single label in front of the platform domain (`alpha` for `alpha.healthfit.com`), else null.
export const subdomainOf = (
  host: string,
  platformDomain: string
): string | null => {
  const suffix = `.${platformDomain}`;
  if (!host.endsWith(suffix)) {
    return null;
  }
  const label = host.slice(0, -suffix.length);
  return /^[a-z0-9-]+$/.test(label) ? label : null;
};
