import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Table, type Column } from '@/components/ui/Table';
import { useGymLocations } from '@/hooks/gym-locations';
import { useTableController } from '@/hooks/table';
import type { GymLocation } from '@gym/shared/types';
import type { GymLocationFormValues } from '@gym/shared/validation/gym-locations';
import { t } from '@/i18n';
import { locationMapLink } from '@/utils/maps';
import { GymLocationFormDrawer } from './GymLocationFormDrawer';
import { OpeningHoursEditor } from '@/views/gym/opening-hours/OpeningHoursEditor';

export const GymLocationsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    locations,
    isLoading,
    error,
    createLocation,
    updateLocation,
    setLocationActive,
  } = useGymLocations();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hoursLocation, setHoursLocation] = useState<GymLocation | null>(null);
  const [editing, setEditing] = useState<GymLocation | null>(null);

  const saveMutation = editing ? updateLocation : createLocation;
  const serverError = saveMutation.error ? saveMutation.error.message : null;

  const openDrawer = (location: GymLocation | null): void => {
    createLocation.reset();
    updateLocation.reset();
    setEditing(location);
    setIsDrawerOpen(true);
  };

  const onSubmit = async (values: GymLocationFormValues): Promise<void> => {
    try {
      if (editing) {
        await updateLocation.mutateAsync({
          locationId: editing.id,
          input: values,
        });
      } else {
        await createLocation.mutateAsync(values);
      }
      setIsDrawerOpen(false);
    } catch {
      // The error is shown in the drawer through serverError.
    }
  };

  const columns: Column<GymLocation>[] = [
    {
      key: 'name',
      header: t('Gym'),
      primary: true,
      sortValue: (location) => location.name,
      searchValue: (location) => location.name,
      cell: (location) => (
        <span className="font-semibold text-bone">{location.name}</span>
      ),
    },
    {
      key: 'address',
      header: t('Location'),
      sortValue: (location) => location.address,
      searchValue: (location) => location.address,
      cell: (location) => location.address,
    },
    {
      key: 'phone',
      header: t('Phone'),
      searchValue: (location) => location.phone,
      cell: (location) =>
        location.phone || <span className="text-bone/40">-</span>,
    },
    {
      key: 'map',
      header: t('Map'),
      searchValue: () => '',
      cell: (location) => {
        const link = locationMapLink(location);
        return (
          <div className="grid gap-1">
            {link ? (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-signal hover:underline"
              >
                {t('Open map')}
              </a>
            ) : null}
            {location.latitude === null || location.longitude === null ? (
              <button
                type="button"
                onClick={() => openDrawer(location)}
                className="text-left text-xs text-warn hover:underline"
              >
                {t('Set a pin for map preview')}
              </button>
            ) : null}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: t('Status'),
      sortValue: (location) => (location.isActive ? 0 : 1),
      searchValue: (location) => (location.isActive ? t('Open') : t('Closed')),
      cell: (location) => (
        <Badge tone={location.isActive ? 'success' : 'neutral'}>
          {location.isActive ? t('Open to members') : t('Closed')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      align: 'right',
      cell: (location) => (
        <ActionMenu
          items={[
            {
              label: t('View opening hours'),
              icon: 'clock',
              onClick: () => setHoursLocation(location),
            },
            {
              label: t('Edit'),
              icon: 'pencil',
              onClick: () => openDrawer(location),
            },
            {
              label: location.isActive ? t('Close') : t('Reopen'),
              icon: 'power',
              tone: location.isActive ? 'warning' : 'success',
              disabled: setLocationActive.isPending,
              onClick: () =>
                setLocationActive.mutate({
                  locationId: location.id,
                  isActive: !location.isActive,
                }),
            },
            {
              label: t('Configure classes'),
              icon: 'dumbbell',
              onClick: () => navigate(`/classes?locationId=${encodeURIComponent(location.id)}`),
            },
            {
              label: t('Configure staff'),
              icon: 'users',
              onClick: () => navigate(`/staff-members?locationId=${encodeURIComponent(location.id)}`),
            },
            {
              label: t('Configure products'),
              icon: 'bag',
              onClick: () => navigate(`/products?locationId=${encodeURIComponent(location.id)}`),
            },
            {
              label: t('Configure cards'),
              icon: 'card',
              onClick: () => navigate(`/cards-lockers?locationId=${encodeURIComponent(location.id)}`),
            },
          ]}
        />
      ),
    },
  ];

  const table = useTableController({ rows: locations, columns });

  return (
    <>
      <PageHeader
        title={t('My')}
        accent={t('gyms')}
      />

      {setLocationActive.error ? (
        <Alert className="mb-4">{setLocationActive.error.message}</Alert>
      ) : null}

      <Table
        controller={table}
        rowKey={(location) => location.id}
        isLoading={isLoading}
        error={error?.message ?? null}
        searchPlaceholder={t('Search gyms')}
        action={
          <Button icon="plus" onClick={() => openDrawer(null)}>
            {t('Add location')}
          </Button>
        }
        emptyTitle={t('No gyms yet')}
        emptyHint={t('Add the places where your members can train.')}
      />

      <OpeningHoursEditor
        location={hoursLocation}
        onClose={() => setHoursLocation(null)}
      />
      <GymLocationFormDrawer
        isOpen={isDrawerOpen}
        location={editing}
        isPending={saveMutation.isPending}
        serverError={serverError}
        onSubmit={onSubmit}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  );
};
