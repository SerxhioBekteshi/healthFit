import React, { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { useOpeningHours } from '@/hooks/opening-hours';
import { t } from '@/i18n';
import { weekdayLabels } from '@/utils/constants/weekdays';
import type { OpeningDay } from '@gym/shared/types';

interface OpeningHoursEditorProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OpeningHoursEditor: React.FC<OpeningHoursEditorProps> = ({
  isOpen,
  onClose,
}) => {
  const { data, isLoading, error, update } = useOpeningHours();
  const [days, setDays] = useState<OpeningDay[]>([]);

  useEffect(() => {
    if (isOpen && data) setDays(data.days);
  }, [isOpen, data]);

  const changeDay = (weekday: number, next: Partial<OpeningDay>): void => {
    setDays((current) =>
      current.map((day) =>
        day.weekday === weekday ? { ...day, ...next } : day
      )
    );
  };

  const toggleDay = (weekday: number, checked: boolean): void => {
    const usual = days.find((day) => day.opensAt !== null);
    changeDay(
      weekday,
      checked
        ? {
            opensAt: usual?.opensAt ?? '06:00',
            closesAt: usual?.closesAt ?? '23:00',
          }
        : { opensAt: null, closesAt: null }
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={t('Opening hours')}
      description={t(
        'Set the days and hours your gym is open. Classes must fit inside this schedule.'
      )}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            loading={update.isPending}
            disabled={days.length !== 7 || isLoading || Boolean(error)}
            onClick={() =>
              update.mutate({ days }, { onSuccess: onClose })
            }
          >
            {t('Save opening hours')}
          </Button>
        </>
      }
    >
      {data ? (
        <p className="mb-4 text-sm text-bone/55">
          {t('Times are shown in {{timezone}}.', {
            timezone: data.timezone,
          })}
        </p>
      ) : null}
      {error ? <Alert className="mb-4">{error.message}</Alert> : null}
      {update.error ? (
        <Alert className="mb-4">{update.error.message}</Alert>
      ) : null}
      {isLoading ? <Skeleton className="h-72" /> : null}
      {data && !isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {days.map((day) => (
            <div
              key={day.weekday}
              className={`rounded-2xl border p-4 transition-colors ${
                day.opensAt === null
                  ? 'border-white/10 bg-white/[0.02]'
                  : 'border-signal/25 bg-signal/[0.05]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-bone">
                    {weekdayLabels[day.weekday]}
                  </p>
                  <p className="mt-0.5 text-xs text-bone/50">
                    {day.opensAt === null ? t('Closed') : t('Open')}
                  </p>
                </div>
                <Switch
                  checked={day.opensAt !== null}
                  label={weekdayLabels[day.weekday]}
                  onChange={(checked) => toggleDay(day.weekday, checked)}
                />
              </div>
              {day.opensAt !== null && day.closesAt !== null ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label className="text-xs text-bone/60">
                    {t('Opens')}
                    <input
                      type="time"
                      aria-label={t('Opens on {{day}}', {
                        day: weekdayLabels[day.weekday],
                      })}
                      value={day.opensAt}
                      onChange={(event) =>
                        changeDay(day.weekday, { opensAt: event.target.value })
                      }
                      className="mt-1 block w-full min-w-0 rounded-lg border border-white/15 bg-graphite px-2 py-2 text-sm text-bone"
                    />
                  </label>
                  <label className="text-xs text-bone/60">
                    {t('Closes')}
                    <input
                      type="time"
                      aria-label={t('Closes on {{day}}', {
                        day: weekdayLabels[day.weekday],
                      })}
                      value={day.closesAt}
                      onChange={(event) =>
                        changeDay(day.weekday, { closesAt: event.target.value })
                      }
                      className="mt-1 block w-full min-w-0 rounded-lg border border-white/15 bg-graphite px-2 py-2 text-sm text-bone"
                    />
                  </label>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </Modal>
  );
};
