// The colour combinations a gym with its own domain can pick for its app (web and mobile).
export type GymThemeId =
  | 'default'
  | 'ocean'
  | 'sunset'
  | 'forest'
  | 'royal'
  | 'crimson'
  | 'gold'
  | 'mono';

// The gym's colour setting. `available` is false while the gym has no own-domain add-on, in which
// case `themeId` is always `default`.
export interface GymThemeSettings {
  themeId: GymThemeId;
  available: boolean;
}
