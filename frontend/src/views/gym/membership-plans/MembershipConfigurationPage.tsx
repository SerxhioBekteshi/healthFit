import React, { useState } from 'react';
import { ExtraPlans } from '@/components/membership-plans/ExtraPlans';
import { isTermPlan } from '@/components/membership-plans/priceTable';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Segmented } from '@/components/ui/Segmented';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMembershipPlans } from '@/hooks/membership-plans';
import { useGenderSettings } from '@/hooks/gender-settings';
import { usePriceList } from '@/hooks/price-lists';
import { t } from '@/i18n';
import { genderLabels, genders } from '@/utils/constants/labels';
import { PriceOffersSection } from '@/views/gym/price-offers/PriceOffersSection';
import type { Gender, MembershipPlan } from '@gym/shared/types';
import type { MembershipPlanFormValues } from '@gym/shared/validation/membership-plans';
import { ExtraPlanFormDrawer } from './ExtraPlanFormDrawer';
import { PriceListNotesEditor } from './PriceListNotesEditor';
import { PriceListPhotosManager } from './PriceListPhotosManager';
import { PriceMatrixEditor } from './PriceMatrixEditor';
import { Section } from './Section';

export const MembershipConfigurationPage: React.FC = () => {
  const {
    plans,
    isLoading,
    error,
    createPlan,
    updatePlan,
    savePriceGrid,
    setPlanActive,
  } = useMembershipPlans();
  const { notes, saveNotes } = usePriceList();
  const {
    settings: genderSettings,
    isLoading: settingsLoading,
    error: settingsError,
  } = useGenderSettings();
  const [gender, setGender] = useState<Gender>('male');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);

  const sharedPrices = genderSettings.samePricesForGenders;
  const gridGender = sharedPrices ? 'male' : gender;
  const genderPlans = plans.filter((plan) => plan.gender === gridGender);
  const extraPlans = sharedPrices ? plans : genderPlans;
  const saveMutation = editing ? updatePlan : createPlan;

  const openDrawer = (plan: MembershipPlan | null): void => {
    createPlan.reset();
    updatePlan.reset();
    setEditing(plan);
    setIsDrawerOpen(true);
  };

  const onSubmitExtra = async (
    values: MembershipPlanFormValues
  ): Promise<void> => {
    try {
      if (editing) {
        await updatePlan.mutateAsync({ planId: editing.id, input: values });
      } else {
        await createPlan.mutateAsync(values);
      }
      setGender(values.gender);
      setIsDrawerOpen(false);
    } catch {
      // The error is shown in the drawer through serverError.
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={t('Membership')}
        title={t('Membership')}
        accent={t('configuration')}
        description={
          sharedPrices
            ? t(
                'Set the standard price list your members see: one price for every weekly frequency and term, for both men and women.'
              )
            : t(
                'Set the standard price list your members see: a price for every weekly frequency and term, per gender.'
              )
        }
      />

      {!sharedPrices && !settingsLoading ? (
        <div className="mb-6">
          <Segmented
            label={t('Prices for')}
            value={gender}
            onChange={setGender}
            options={genders.map((value) => ({
              value,
              label: genderLabels[value],
            }))}
          />
        </div>
      ) : null}

      {error ? <Alert className="mb-4">{error.message}</Alert> : null}
      {setPlanActive.error ? (
        <Alert className="mb-4">{setPlanActive.error.message}</Alert>
      ) : null}

      <section className="mb-10">
        {isLoading || settingsLoading ? (
          <Skeleton className="h-72" />
        ) : (
          <PriceMatrixEditor
            key={gridGender}
            plans={genderPlans}
            isSaving={savePriceGrid.isPending}
            error={savePriceGrid.error?.message ?? null}
            onSave={async (cells) => {
              await savePriceGrid.mutateAsync({ gender: gridGender, cells });
            }}
          />
        )}
      </section>

      <Section
        title={t('Passes and extras')}
        hint={
          sharedPrices
            ? t(
                'Daily passes, visit packs and personal training. Changes apply to new memberships only.'
              )
            : t(
                'Daily pass, visit packs and personal training for {{gender}}.',
                { gender: genderLabels[gender].toLowerCase() }
              )
        }
        action={
          <Button
            variant="secondary"
            icon="plus"
            onClick={() => openDrawer(null)}
          >
            {t('Add extra')}
          </Button>
        }
      >
        {extraPlans.some((plan) => !isTermPlan(plan)) ? (
          <ExtraPlans
            title=""
            plans={extraPlans}
            showGender={sharedPrices}
            renderAction={(plan) => (
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  icon="pencil"
                  aria-label={t('Edit {{name}}', { name: plan.name })}
                  onClick={() => openDrawer(plan)}
                />
                <Button
                  size="sm"
                  variant={plan.isActive ? 'warning' : 'success'}
                  disabled={setPlanActive.isPending}
                  onClick={() =>
                    setPlanActive.mutate({
                      planId: plan.id,
                      isActive: !plan.isActive,
                    })
                  }
                >
                  {plan.isActive ? t('Hide') : t('Show')}
                </Button>
              </div>
            )}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center text-sm text-bone/50">
            {t('No extras yet. Add a daily pass or a visit pack.')}
          </div>
        )}
      </Section>

      {settingsLoading ? (
        <Skeleton className="mb-10 h-32" />
      ) : settingsError ? (
        <Alert className="mb-10">{settingsError.message}</Alert>
      ) : (
        <PriceOffersSection plans={plans} sharedPrices={sharedPrices} />
      )}

      <Section
        title={t('Notes')}
        hint={t(
          'Lines shown under the price list for every member, for example opening hours or classes included.'
        )}
      >
        <PriceListNotesEditor
          notes={notes}
          isSaving={saveNotes.isPending}
          error={saveNotes.error?.message ?? null}
          onSave={async (next) => {
            await saveNotes.mutateAsync({ notes: next });
          }}
        />
      </Section>

      <Section
        title={t('Photos')}
        hint={t(
          'Show your gym on the price list: equipment, classes, the front desk.'
        )}
      >
        <PriceListPhotosManager />
      </Section>

      <ExtraPlanFormDrawer
        isOpen={isDrawerOpen}
        plan={editing}
        defaultGender={gridGender}
        isPending={saveMutation.isPending}
        serverError={saveMutation.error ? saveMutation.error.message : null}
        onSubmit={onSubmitExtra}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  );
};
