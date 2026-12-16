import { env } from '@/config/env';
import { prisma } from '@/db/client';
import { normalizeHost, subdomainOf } from '@/utils/hosts';

const CACHE_MS = 60_000;
const cache = new Map<string, { trusted: boolean; until: number }>();

const isGymHost = async (host: string): Promise<boolean> => {
  const subdomain = subdomainOf(host, env.platformDomain);
  const gym = await prisma.gym.findFirst({
    where: {
      OR: [
        ...(subdomain ? [{ subdomain }] : []),
        { customDomain: host, customDomainStatus: 'verified' as const },
      ],
    },
    select: { id: true },
  });
  return gym !== null;
};

// A web origin may call the API with cookies when it is listed in CORS_ORIGINS or is the address of a
// gym (its subdomain, or its verified own domain). Answers are cached briefly: this runs on every request.
export const isTrustedWebOrigin = async (origin: string): Promise<boolean> => {
  if (env.corsOrigins.includes(origin)) {
    return true;
  }
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  const host = normalizeHost(url.hostname);
  if (!host || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
    return false;
  }

  const cached = cache.get(host);
  if (cached && cached.until > Date.now()) {
    return cached.trusted;
  }
  const trusted = await isGymHost(host);
  cache.set(host, { trusted, until: Date.now() + CACHE_MS });
  return trusted;
};
