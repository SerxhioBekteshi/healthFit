import React from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { DomainDnsPanel } from '@/components/common/DomainDnsPanel';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { t } from '@/i18n';
import type { Gym, PlatformDomainSettings } from '@gym/shared/types';
import type { GymFormValues } from '@gym/shared/validation/gyms';

interface DomainFieldsProps {
  register: UseFormRegister<GymFormValues>;
  errors: FieldErrors<GymFormValues>;
  gym: Gym | null;
  settings: PlatformDomainSettings | undefined;
  isVerifying: boolean;
  onVerify: () => void;
}

// The gym's address: a subdomain on the platform domain, and its own domain as a paid add-on that
// needs two DNS records before it serves the gym.
export const DomainFields: React.FC<DomainFieldsProps> = ({
  register,
  errors,
  gym,
  settings,
  isVerifying,
  onVerify,
}) => {
  const canSetDomain = gym?.customDomainAddon ?? false;
  const dns = gym?.customDomainDns ?? null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id="subdomain"
          label={t('Subdomain')}
          error={errors.subdomain?.message}
        >
          <div className="flex items-center rounded-xl border border-white/10 bg-white/[0.04] transition focus-within:border-signal/60 focus-within:ring-2 focus-within:ring-signal/20">
            <input
              id="subdomain"
              className="w-full rounded-l-xl border-0 bg-transparent px-3.5 py-2.5 text-sm text-bone outline-none placeholder:text-bone/30"
              placeholder="downtown"
              {...register('subdomain', {
                setValueAs: (value: string) => value.trim().toLowerCase(),
              })}
            />
            <span className="whitespace-nowrap border-l border-white/10 px-2.5 py-2.5 text-xs text-bone/45">
              .{settings?.platformDomain ?? '…'}
            </span>
          </div>
        </FormField>
        <FormField
          id="customDomain"
          label={t('Custom Domain')}
          hint={
            canSetDomain
              ? t('Save, then publish the DNS records shown below.')
              : t(
                  "Add the custom domain add-on to the gym's subscription first."
                )
          }
          error={errors.customDomain?.message}
        >
          <input
            id="customDomain"
            readOnly={!canSetDomain}
            className={`${fieldInputClass} ${canSetDomain ? '' : 'opacity-50'}`}
            placeholder="yourgym.com"
            {...register('customDomain')}
          />
        </FormField>
      </div>

      {gym && dns ? (
        <DomainDnsPanel
          domain={gym.customDomain}
          status={gym.customDomainStatus}
          dns={dns}
          isVerifying={isVerifying}
          onVerify={onVerify}
        />
      ) : null}
    </>
  );
};
