import type { IconName } from '@/components/ui/Icon';
import { msg, translated } from '@/i18n';
import type { UserRole } from '@gym/shared/types';

// Labels and groups are English `msg` texts; the sidebar translates them when shown.

export interface NavigationChild {
  label: string;
  to: string;
}

export interface NavigationItem {
  label: string;
  to: string;
  icon: IconName;
  group: string;
  // Renders the item as an expandable submenu.
  children?: NavigationChild[];
}

export const roleHomePath: Record<UserRole, string> = {
  super_admin: '/super-admin/dashboard',
  gym_admin: '/dashboard',
  client: '/client/dashboard',
};

export const roleLabels = translated<UserRole>({
  super_admin: msg('Platform owner'),
  gym_admin: msg('Gym admin'),
  client: msg('Member'),
});

const superAdminNavigationItems: NavigationItem[] = [
  {
    label: msg('Dashboard'),
    to: '/super-admin/dashboard',
    icon: 'dashboard',
    group: msg('Overview'),
  },
  {
    label: msg('Gyms'),
    to: '/super-admin/gyms',
    icon: 'building',
    group: msg('Platform'),
  },
  {
    label: msg('Gym admins'),
    to: '/super-admin/gym-admins',
    icon: 'user-cog',
    group: msg('Platform'),
  },
  {
    label: msg('Requests'),
    to: '/super-admin/signup-requests',
    icon: 'inbox',
    group: msg('Platform'),
  },
  {
    label: msg('Plans'),
    to: '/super-admin/platform-plans',
    icon: 'badge',
    group: msg('Billing'),
  },
  {
    label: msg('Subscriptions'),
    to: '/super-admin/gym-subscriptions',
    icon: 'card',
    group: msg('Billing'),
  },
  {
    label: msg('Billings'),
    to: '/super-admin/billings',
    icon: 'receipt',
    group: msg('Billing'),
  },
];

const gymAdminNavigationItems: NavigationItem[] = [
  {
    label: msg('Dashboard'),
    to: '/dashboard',
    icon: 'dashboard',
    group: msg('Overview'),
  },
  {
    label: msg('Clients'),
    to: '/clients',
    icon: 'users',
    group: msg('Manage'),
    children: [
      { label: msg('Directory'), to: '/clients' },
      { label: msg('Pricing'), to: '/memberships/configuration' },
      { label: msg('Attendance'), to: '/attendance' },
    ],
  },
  {
    label: msg('Programs'),
    to: '/workout-programs',
    icon: 'dumbbell',
    group: msg('Manage'),
    children: [
      { label: msg('Workouts'), to: '/workout-programs' },
      { label: msg('Classes'), to: '/classes' },
    ],
  },
  {
    label: msg('Operations'),
    to: '/gym-locations',
    icon: 'pin',
    group: msg('Manage'),
    children: [
      { label: msg('Locations'), to: '/gym-locations' },
      { label: msg('Products'), to: '/products' },
      { label: msg('Staff'), to: '/staff-members' },
      { label: msg('Closures'), to: '/closures' },
      { label: msg('Cards & lockers'), to: '/cards-lockers' },
    ],
  },
  {
    label: msg('Settings'),
    to: '/settings',
    icon: 'card',
    group: msg('Manage'),
  },
];

const clientNavigationItems: NavigationItem[] = [
  {
    label: msg('Dashboard'),
    to: '/client/dashboard',
    icon: 'dashboard',
    group: msg('Menu'),
  },
  {
    label: msg('Workouts'),
    to: '/client/workouts',
    icon: 'dumbbell',
    group: msg('Menu'),
  },
  {
    label: msg('Classes'),
    to: '/client/classes',
    icon: 'clock',
    group: msg('Menu'),
  },
  {
    label: msg('Gym details'),
    to: '/client/locations',
    icon: 'pin',
    group: msg('Menu'),
  },
  {
    label: msg('Explore gyms'),
    to: '/client/explore',
    icon: 'building',
    group: msg('Menu'),
  },
  {
    label: msg('Membership'),
    to: '/client/membership',
    icon: 'badge',
    group: msg('Menu'),
  },
  {
    label: msg('Products'),
    to: '/client/products',
    icon: 'bag',
    group: msg('Menu'),
  },
  {
    label: msg('Balance'),
    to: '/client/balance',
    icon: 'wallet',
    group: msg('Menu'),
  },
  {
    label: msg('History'),
    to: '/client/history',
    icon: 'clock',
    group: msg('Menu'),
  },
];

export const navigationByRole: Record<UserRole, NavigationItem[]> = {
  super_admin: superAdminNavigationItems,
  gym_admin: gymAdminNavigationItems,
  client: clientNavigationItems,
};

export const communityPath = '/client/community';

// A client who signed up without a gym only sees the page that lets them choose one.
export const communityNavigationItems: NavigationItem[] = [
  {
    label: msg('Find a gym'),
    to: communityPath,
    icon: 'pin',
    group: msg('Menu'),
  },
];
