import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { useFinanceActions } from '@/hooks/finances';
import { t } from '@/i18n';
import { localDay } from '@/utils/finances';
import { toast } from '@/utils/toast';
import { financeEntrySchema, type FinanceEntryValues } from '@gym/shared/validation/finances';
import type { FinanceTransaction } from '@gym/shared/types';

interface EntryDialogProps {
  isOpen: boolean;
  entry?: FinanceTransaction | null;
  onClose: () => void;
}

const incomeCategories = ['membership', 'personal_training', 'classes', 'other_services', 'other'] as const;
export const categoryLabel = (value: string): string => {
  switch (value) {
    case 'membership': return t('Membership');
    case 'personal_training': return t('Personal training');
    case 'classes': return t('Classes');
    case 'other_services': return t('Other services');
    case 'other': return t('Other');
    default: return value;
  }
};

const initial = (entry?: FinanceTransaction | null): FinanceEntryValues => ({
  kind: 'income',
  category: entry?.category as FinanceEntryValues['category'] ?? 'other_services',
  description: entry?.description ?? '',
  amount: entry?.amount ?? 0,
  occurredAt: entry?.occurredAt.slice(0, 10) ?? localDay(new Date()),
  reference: entry?.reference ?? '',
});
const field = 'w-full rounded-lg border border-white/15 bg-graphite px-3 py-2 text-sm text-bone';

export const EntryDialog: React.FC<EntryDialogProps> = ({ isOpen, entry, onClose }) => {
  const [form, setForm] = useState<FinanceEntryValues>(() => initial(entry));
  const { createEntry, updateEntry } = useFinanceActions();
  useEffect(() => {
    if (isOpen) setForm(initial(entry));
  }, [isOpen, entry]);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = financeEntrySchema.safeParse(form);
    if (!parsed.success) {
      toast.error(t('Please check the transaction details.'));
      return;
    }
    if (entry) {
      updateEntry.mutate({ id: entry.id, input: parsed.data }, { onSuccess: onClose });
    } else {
      createEntry.mutate(parsed.data, { onSuccess: onClose });
    }
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={entry ? t('Edit transaction') : t('Add income')}
    >
      <form className="space-y-4" onSubmit={submit}>
        <Select
          label={t('Category')}
          value={form.category}
          options={incomeCategories.map((category) => ({ value: category, label: categoryLabel(category) }))}
          onChange={(category) => setForm({ ...form, category })}
        />
        <label className="grid gap-1 text-sm text-bone/65">
          {t('Description')}
          <input required className={field} value={form.description} onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          } />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm text-bone/65">
            {t('Amount')}
            <input type="number" min="0.01" step="0.01" required className={field} value={form.amount}
              onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} />
          </label>
          <label className="grid gap-1 text-sm text-bone/65">
            {t('Date')}
            <input type="date" required className={field} value={form.occurredAt} onChange={(event) =>
              setForm({ ...form, occurredAt: event.target.value })
            } />
          </label>
        </div>
        <label className="grid gap-1 text-sm text-bone/65">
          {t('Reference')}
          <input className={field} value={form.reference} onChange={(event) =>
            setForm({ ...form, reference: event.target.value })
          } />
        </label>
        <p className="text-xs text-bone/50">
          {t('Manual income is recorded separately from automatic membership and product sales.')}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" loading={createEntry.isPending || updateEntry.isPending}>
            {t('Save transaction')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
