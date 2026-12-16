import type { CurrencyCode } from '../gyms';

// A tier the platform sells to gyms. Prices are in one currency; a gym can only take a tier of its own.
export interface PlatformPlan {
  id: string;
  name: string;
  currency: CurrencyCode;
  monthlyPrice: number;
  yearlyPrice: number;
  // One-time onboarding fee, charged with the first payment.
  setupFee: number;
  // Add-on price per month for the gym's own domain.
  customDomainMonthlyPrice: number;
  // Null means unlimited.
  maxLocations: number | null;
  isActive: boolean;
  subscriptionCount: number;
  createdAt: string;
  updatedAt: string;
}

// What the landing page and the sign-up form show: only the active tiers and their prices.
export type PublicPlatformPlan = Pick<
  PlatformPlan,
  | 'id'
  | 'name'
  | 'currency'
  | 'monthlyPrice'
  | 'yearlyPrice'
  | 'setupFee'
  | 'customDomainMonthlyPrice'
  | 'maxLocations'
>;

export interface PublicPlatformOffer {
  // Gyms without their own domain are reached at <subdomain>.<platformDomain>.
  platformDomain: string;
  plans: PublicPlatformPlan[];
}
