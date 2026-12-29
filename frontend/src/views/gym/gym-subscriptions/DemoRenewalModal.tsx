import React, { useState } from 'react';
import { CardFields } from '@/components/payments/CardFields';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import type { CardSummary, GymSubscription } from '@gym/shared/types';

interface DemoRenewalModalProps {
  subscription: GymSubscription | null;
  isPending: boolean;
  error: string | null;
  onSubmit: (card: CardSummary) => void;
  onClose: () => void;
}

export const DemoRenewalModal: React.FC<DemoRenewalModalProps> = ({
  subscription,
  isPending,
  error,
  onSubmit,
  onClose,
}) => {
  const [card, setCard] = useState<CardSummary | null>(null);

  const close = (): void => {
    setCard(null);
    onClose();
  };

  return (
    <Modal
      isOpen={subscription !== null}
      title={t('Demo card renewal')}
      description={subscription
        ? t('Simulate a payment of {{amount}} for the next period.', {
            amount: formatMoney(subscription.amountDue, subscription.currency),
          })
        : undefined}
      onClose={close}
      footer={
        <>
          <Button variant="ghost" onClick={close}>{t('Cancel')}</Button>
          <Button disabled={!card} loading={isPending} onClick={() => card && onSubmit(card)}>
            {t('Record demo renewal')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Alert tone="warning">
          {t('Development demo only. No card is charged and no money is transferred to an IBAN.')}
        </Alert>
        {subscription ? <CardFields onChange={setCard} /> : null}
        {error ? <Alert>{error}</Alert> : null}
      </div>
    </Modal>
  );
};
