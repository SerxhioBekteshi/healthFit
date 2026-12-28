import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClientInviteDialog } from '@/components/clients/ClientInviteDialog';
import { GymJoinDialog } from '@/components/clients/GymJoinDialog';
import {
  AssignMembershipDrawer,
  type AssignDefaults,
} from '@/components/memberships/AssignMembershipDrawer';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { useClients } from '@/hooks/clients';
import { useIssueClientInvite } from '@/hooks/client-invites';
import { useConfirm } from '@/hooks/confirm';
import { useMembershipPlans } from '@/hooks/membership-plans';
import { useMemberships } from '@/hooks/memberships';
import { t } from '@/i18n';
import type { Client, ClientInvite, Membership } from '@gym/shared/types';
import { nextStart } from '@/utils/memberships';
import type { CreateClientValues } from '@gym/shared/validation/clients';
import type { CreateMembershipValues } from '@gym/shared/validation/memberships';
import { ClientBalanceDrawer } from './ClientBalanceDrawer';
import { clientColumns } from './clientColumns';
import { ClientDetailsDrawer } from './ClientDetailsDrawer';
import { ClientFormDrawer } from './ClientFormDrawer';
import { ClientsTable } from './ClientsTable';
import { groupMemberships, summaryMembership } from './membershipSummary';

export const ClientsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const creditOnly = searchParams.get('credit') === 'positive';
  const {
    clients,
    isLoading,
    error,
    createClient,
    updateClient,
    setClientActive,
  } = useClients();
  const { plans } = useMembershipPlans();
  const {
    memberships,
    isLoading: membershipsLoading,
    error: membershipsError,
    createMembership,
    cancelMembership,
    confirmPayment,
  } = useMemberships();
  const { confirm, dialog } = useConfirm();
  const issueInvite = useIssueClientInvite();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [selected, setSelected] = useState<Client | null>(null);
  const [balanceClient, setBalanceClient] = useState<Client | null>(null);
  const [invite, setInvite] = useState<{
    clientId: string;
    clientName: string;
    clientEmail: string;
    link: ClientInvite;
  } | null>(null);
  const [assignDefaults, setAssignDefaults] = useState<AssignDefaults | null>(
    null
  );
  const [joinOpen, setJoinOpen] = useState(false);

  const activeClients = clients.filter((client) => client.isActive);
  const activePlans = plans.filter((plan) => plan.isActive);
  const membershipsByClient = useMemo(
    () => groupMemberships(memberships),
    [memberships]
  );
  const summaries = useMemo(
    () =>
      new Map(
        [...membershipsByClient].map(([id, rows]) => [
          id,
          summaryMembership(rows),
        ])
      ),
    [membershipsByClient]
  );
  const activeMembershipIds = useMemo(
    () =>
      new Set(
        memberships
          .filter(
            (membership) =>
              membership.status === 'active' &&
              membership.paymentStatus === 'paid'
          )
          .map((membership) => membership.clientId)
      ),
    [memberships]
  );

  const openAssign = (client: Client): void => {
    createMembership.reset();
    setAssignDefaults({ clientId: client.id });
  };

  const openReview = (client: Client): void => {
    cancelMembership.reset();
    confirmPayment.reset();
    setSelected(client);
  };

  const openRenew = (membership: Membership): void => {
    createMembership.reset();
    setSelected(null);
    setAssignDefaults({
      clientId: membership.clientId,
      planId: membership.planId,
      startDate: nextStart(membershipsByClient.get(membership.clientId) ?? [])
        .date,
      renewing: true,
    });
  };

  const askCancelMembership = (membership: Membership): void =>
    confirm({
      title: t('Cancel this membership?'),
      description: t(
        '{{name}} will lose access with {{plan}}. This cannot be undone.',
        {
          name:
            clients.find((client) => client.id === membership.clientId)
              ?.fullName ?? t('The client'),
          plan: membership.planName,
        }
      ),
      confirmLabel: t('Cancel membership'),
      cancelLabel: t('Keep membership'),
      onConfirm: () => cancelMembership.mutate(membership.id),
    });

  const onAssign = async (values: CreateMembershipValues): Promise<void> => {
    try {
      await createMembership.mutateAsync(values);
      setAssignDefaults(null);
    } catch {
      // The error is shown in the drawer through serverError.
    }
  };

  const askDisable = (client: Client): void =>
    confirm({
      title: t('Disable this account?'),
      description: t(
        '{{name}} will not be able to sign in or check in. Their memberships stay as they are, and you can enable the account again.',
        { name: client.fullName }
      ),
      confirmLabel: t('Disable account'),
      tone: 'warning',
      onConfirm: () =>
        setClientActive.mutate({ clientId: client.id, isActive: false }),
    });

  const saveMutation = editing ? updateClient : createClient;
  const serverError = saveMutation.error ? saveMutation.error.message : null;

  const openDrawer = (client: Client | null): void => {
    createClient.reset();
    updateClient.reset();
    setEditing(client);
    setIsDrawerOpen(true);
  };

  const showInvite = async (client: Client): Promise<void> => {
    try {
      const link = await issueInvite.mutateAsync(client.id);
      setInvite({
        clientId: client.id,
        clientName: client.fullName,
        clientEmail: client.email,
        link,
      });
    } catch {
      // The error toast already explains what went wrong.
    }
  };

  const onSubmit = async (values: CreateClientValues): Promise<void> => {
    try {
      if (editing) {
        await updateClient.mutateAsync({
          clientId: editing.id,
          input: values,
        });
        setIsDrawerOpen(false);
      } else {
        const created = await createClient.mutateAsync(values);
        setIsDrawerOpen(false);
        // The gym never sets a password: hand over the link so the client chooses their own.
        await showInvite(created);
      }
    } catch {
      // The error is shown in the drawer through serverError.
    }
  };

  const columns = clientColumns({
    summaries,
    membershipsByClient,
    activeMembershipIds,
    canAssign: activePlans.length > 0,
    invitePending: issueInvite.isPending,
    statusPending: setClientActive.isPending,
    onAssign: openAssign,
    onReview: openReview,
    onBalance: setBalanceClient,
    onEdit: openDrawer,
    onInvite: (client) => void showInvite(client),
    onDisable: askDisable,
    onEnable: (client) =>
      setClientActive.mutate({ clientId: client.id, isActive: true }),
  });

  return (
    <>
      <PageHeader title={t('Clients')} />
      {setClientActive.error ? (
        <Alert className="mb-4">{setClientActive.error.message}</Alert>
      ) : null}
      <ClientsTable
        clients={clients}
        columns={columns}
        activeMembershipIds={activeMembershipIds}
        creditOnly={creditOnly}
        onCreditFilterChange={(enabled) => {
          setSearchParams((current) => {
            const next = new URLSearchParams(current);
            if (enabled) next.set('credit', 'positive');
            else next.delete('credit');
            return next;
          });
        }}
        isLoading={isLoading || membershipsLoading}
        error={error?.message ?? membershipsError?.message ?? null}
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              icon="scan"
              onClick={() => setJoinOpen(true)}
            >
              {t('Join link')}
            </Button>
            <Button icon="plus" onClick={() => openDrawer(null)}>
              {t('Create client')}
            </Button>
          </div>
        }
      />
      <ClientFormDrawer
        isOpen={isDrawerOpen}
        client={editing}
        isPending={saveMutation.isPending}
        serverError={serverError}
        onSubmit={onSubmit}
        onClose={() => setIsDrawerOpen(false)}
      />
      <ClientDetailsDrawer
        client={selected}
        memberships={
          selected ? (membershipsByClient.get(selected.id) ?? []) : []
        }
        canAssign={selected?.isActive === true && activePlans.length > 0}
        actionError={
          cancelMembership.error?.message ??
          confirmPayment.error?.message ??
          null
        }
        isConfirming={confirmPayment.isPending}
        isCancelling={cancelMembership.isPending}
        onAssign={(client) => {
          setSelected(null);
          openAssign(client);
        }}
        onRenew={openRenew}
        onConfirmPayment={(membership) => confirmPayment.mutate(membership.id)}
        onCancelMembership={askCancelMembership}
        onClose={() => setSelected(null)}
      />
      <ClientBalanceDrawer
        client={balanceClient}
        onClose={() => setBalanceClient(null)}
      />
      <AssignMembershipDrawer
        isOpen={assignDefaults !== null}
        clients={activeClients}
        plans={activePlans}
        defaults={assignDefaults ?? undefined}
        isPending={createMembership.isPending}
        serverError={createMembership.error?.message ?? null}
        onSubmit={onAssign}
        onClose={() => setAssignDefaults(null)}
      />
      <ClientInviteDialog
        invite={invite?.link ?? null}
        clientId={invite?.clientId ?? ''}
        clientName={invite?.clientName ?? ''}
        clientEmail={invite?.clientEmail ?? ''}
        onClose={() => setInvite(null)}
      />
      <GymJoinDialog isOpen={joinOpen} onClose={() => setJoinOpen(false)} />
      {dialog}
    </>
  );
};
