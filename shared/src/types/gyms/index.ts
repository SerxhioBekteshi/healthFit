// Where a gym operates; decides the default language and, with it, the gym's currency.
export type CountryCode = 'AL' | 'GB' | 'IT' | 'DE' | 'GR';

// The money of a gym: Albanian lek, euro or pound. Amounts are never converted between them.
export type CurrencyCode = 'ALL' | 'EUR' | 'GBP';

export interface Gym {
  id: string;
  name: string;
  location: string;
  country: CountryCode;
  // Set from the country when the gym opens and never changes with a member's language.
  currency: CurrencyCode;
  // True once the gym has prices or payments; its country (and currency) can no longer change.
  countryLocked: boolean;
  businessHours: string;
  opensAt: string;
  closesAt: string;
  timezone: string;
  adminEmails: string[];
  isActive: boolean;
  logoUrl: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  subdomain: string;
  customDomain: string;
  // The address visitors use: the verified custom domain, else `<subdomain>.<platform domain>`, else empty.
  host: string;
  customDomainStatus: CustomDomainStatus;
  // True when the gym's subscription includes the custom domain add-on.
  customDomainAddon: boolean;
  // The DNS records the gym has to publish; null until a custom domain is set.
  customDomainDns: CustomDomainDns | null;
  // True while the platform keeps the gym closed for an unpaid subscription.
  suspendedForNonPayment: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CustomDomainStatus = 'none' | 'pending' | 'verified';

export interface CustomDomainDns {
  // TXT record that proves the gym owns the domain.
  txtName: string;
  txtValue: string;
  // Where the domain's CNAME record has to point.
  cnameTarget: string;
}

// What the platform owner needs to explain domains to a gym.
export interface PlatformDomainSettings {
  // Domain the gyms' subdomains live under (`alpha.<platformDomain>`).
  platformDomain: string;
  // Where a gym's own domain has to point its CNAME record.
  customDomainTarget: string;
}

// Where a gym is reached, as its own admin sees it.
export interface GymAddress extends PlatformDomainSettings {
  subdomain: string;
  customDomain: string;
  // The address visitors use: the verified custom domain, else the platform address, else empty.
  host: string;
  customDomainStatus: CustomDomainStatus;
  // True when the gym's subscription includes the custom domain add-on.
  customDomainAddon: boolean;
  customDomainDns: CustomDomainDns | null;
}

// What the sign-in page needs to look like the gym's own; resolved from the host name.
export interface GymBranding {
  name: string;
  logoUrl: string;
  country: CountryCode;
}
