import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { useClients } from '@/hooks/clients';
import { useFinanceActions, useFinanceSettings } from '@/hooks/finances';
import { t } from '@/i18n';
import { localDay } from '@/utils/finances';
import { toast } from '@/utils/toast';
import { createInvoiceSchema, type CreateInvoiceValues } from '@gym/shared/validation/finances';

interface InvoiceDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const tomorrow = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return localDay(date);
};

const initial = (): CreateInvoiceValues => ({
  buyerName: '',
  buyerAddress: '',
  buyerTaxId: '',
  dueDate: tomorrow(),
  lines: [{ description: '', quantity: 1, unitPrice: 0, discount: 0 }],
});

const field = 'w-full rounded-lg border border-white/15 bg-graphite px-3 py-2 text-sm text-bone';
const label = 'grid gap-1 text-xs font-medium text-bone/65';

export const InvoiceDialog: React.FC<InvoiceDialogProps> = ({ isOpen, onClose }) => {
  const [form, setForm] = useState<CreateInvoiceValues>(initial);
  const { clients } = useClients();
  const { data: settings } = useFinanceSettings();
  const { createInvoice } = useFinanceActions();
  const updateLine = (index: number, change: Partial<CreateInvoiceValues['lines'][number]>) =>
    setForm((current) => ({
      ...current,
      lines: current.lines.map((line, position) =>
        position === index ? { ...line, ...change } : line
      ),
    }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = createInvoiceSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(t('Please check the invoice details.'));
      return;
    }
    createInvoice.mutate(parsed.data, {
      onSuccess: () => {
        setForm(initial());
        onClose();
      },
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={t('Create internal invoice')}
      description={t('This document is not a fiscal invoice. No payment is charged when you create it.')}
    >
      <form id="finance-invoice-form" onSubmit={submit} className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('Existing client (optional)')}
            value={form.clientId ?? ''}
            options={[
              { value: '', label: t('No linked client') },
              ...clients.map((client) => ({ value: client.id, label: client.fullName })),
            ]}
            onChange={(id) => {
              const client = clients.find((item) => item.id === id);
              setForm((current) => ({
                ...current,
                clientId: client?.id || undefined,
                buyerName: client?.fullName ?? current.buyerName,
              }));
            }}
          />
          <label className={label}>
            {t('Buyer name')}
            <input required className={field} value={form.buyerName} onChange={(event) =>
              setForm({ ...form, buyerName: event.target.value })
            } />
          </label>
          <label className={label}>
            {t('Buyer address')}
            <input className={field} value={form.buyerAddress} onChange={(event) =>
              setForm({ ...form, buyerAddress: event.target.value })
            } />
          </label>
          <label className={label}>
            {t('Buyer tax ID')}
            <input className={field} value={form.buyerTaxId} onChange={(event) =>
              setForm({ ...form, buyerTaxId: event.target.value })
            } />
          </label>
          <label className={label}>
            {t('Due date')}
            <input type="date" required className={field} value={form.dueDate} onChange={(event) =>
              setForm({ ...form, dueDate: event.target.value })
            } />
          </label>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-bone">{t('Line items')}</h3>
            <Button
              size="sm"
              variant="secondary"
              disabled={form.lines.length >= 30}
              onClick={() => setForm({
                ...form,
                lines: [...form.lines, { description: '', quantity: 1, unitPrice: 0, discount: 0 }],
              })}
            >
              {t('Add line')}
            </Button>
          </div>
          {form.lines.map((line, index) => (
            <div key={index} className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-6">
              <label className={`${label} col-span-2`}>
                {t('Description')}
                <input required className={field} value={line.description} onChange={(event) =>
                  updateLine(index, { description: event.target.value })
                } />
              </label>
              <label className={label}>
                {t('Quantity')}
                <input type="number" min="1" step="1" required className={field} value={line.quantity} onChange={(event) =>
                  updateLine(index, { quantity: Number(event.target.value) })
                } />
              </label>
              <label className={label}>
                {t('Unit price')}
                <input type="number" min="0.01" step="0.01" required className={field} value={line.unitPrice} onChange={(event) =>
                  updateLine(index, { unitPrice: Number(event.target.value) })
                } />
              </label>
              <label className={label}>
                {t('Discount')}
                <input type="number" min="0" step="0.01" className={field} value={line.discount} onChange={(event) =>
                  updateLine(index, { discount: Number(event.target.value) })
                } />
              </label>
              <label className={label}>
                {t('VAT rate (%)')}
                <input type="number" min="0" max="100" step="0.01" className={field}
                  value={line.taxRate ?? (settings?.vatRegistered ? settings.vatRate : 0)}
                  disabled={!settings?.vatRegistered}
                  onChange={(event) => updateLine(index, { taxRate: Number(event.target.value) })}
                />
              </label>
              {form.lines.length > 1 ? (
                <Button size="sm" variant="ghost" onClick={() => setForm({
                  ...form, lines: form.lines.filter((_, position) => position !== index),
                })}>
                  {t('Remove line')}
                </Button>
              ) : null}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" loading={createInvoice.isPending}>{t('Create invoice')}</Button>
        </div>
      </form>
    </Modal>
  );
};
