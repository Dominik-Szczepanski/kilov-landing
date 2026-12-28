/**
 * Release status of every feature shown on the page. Single source of truth:
 * when a feature ships, change it here and both language versions follow.
 *
 * test:    in the build the author trains with
 * code:    finished in code, not released
 * planned: no code yet
 */
export type Status = 'test' | 'code' | 'planned';

export const FEATURE_STATUS = {
  gym: 'test',
  history: 'test',
  starterPlans: 'code',
  week: 'code',
  recap: 'code',
  team: 'code',
  data: 'code',
  food: 'planned',
} as const satisfies Record<string, Status>;

export type Feature = keyof typeof FEATURE_STATUS;
