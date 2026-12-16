import { useSyncExternalStore } from 'react';
import type { GymThemeId } from '@gym/shared/types';

let current: GymThemeId = 'default';
const listeners = new Set<() => void>();

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = (): GymThemeId => current;

// The colour combination of the member's gym, from `/me` (`gymTheme`); `default` when signed out.
export const setGymTheme = (themeId: GymThemeId): void => {
  if (themeId === current) return;
  current = themeId;
  listeners.forEach((listener) => listener());
};

export const useGymThemeId = (): GymThemeId =>
  useSyncExternalStore(subscribe, getSnapshot);
