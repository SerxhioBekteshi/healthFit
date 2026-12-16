import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { t } from '@/i18n';
import {
  customDomainStatusLabels,
  customDomainStatusTone,
} from '@/utils/constants/labels';
import type { CustomDomainDns, CustomDomainStatus } from '@gym/shared/types';

interface DomainDnsPanelProps {
  domain: string;
  status: CustomDomainStatus;
  dns: CustomDomainDns;
  isVerifying: boolean;
  onVerify: () => void;
}

const DnsRecord: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div>
    <p className="text-xs text-bone/45">{label}</p>
    <p className="break-all font-mono text-xs text-bone">{value}</p>
  </div>
);

// The two DNS records a gym publishes for its own domain, and the check that finds them.
export const DomainDnsPanel: React.FC<DomainDnsPanelProps> = ({
  domain,
  status,
  dns,
  isVerifying,
  onVerify,
}) => (
  <div className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm font-medium text-bone">
        {t('DNS records for {{domain}}', { domain })}
      </p>
      <Badge tone={customDomainStatusTone[status]}>
        {customDomainStatusLabels[status]}
      </Badge>
    </div>
    <DnsRecord
      label={t('1. CNAME record: point the domain to')}
      value={dns.cnameTarget}
    />
    <DnsRecord
      label={t('2. TXT record at {{name}}', { name: dns.txtName })}
      value={dns.txtValue}
    />
    {status === 'pending' ? (
      <div>
        <Button
          size="sm"
          variant="secondary"
          loading={isVerifying}
          onClick={onVerify}
        >
          {t('Check DNS now')}
        </Button>
        <p className="mt-2 text-xs text-bone/40">
          {t(
            'DNS changes can take a few hours. The domain serves the gym once the TXT record is found.'
          )}
        </p>
      </div>
    ) : null}
  </div>
);
