export type NavTabId =
  | 'home'
  | 'portal'
  | 'attendance'
  | 'ecz'
  | 'gamification'
  | 'conferences'
  | 'library'
  | 'chat'
  | 'clubs'
  | 'calendar'
  | 'admin'
  | 'settings'
  | 'contact';

export const NAV_TAB_ORDER: readonly NavTabId[] = [
  'home',
  'portal',
  'attendance',
  'ecz',
  'gamification',
  'conferences',
  'library',
  'chat',
  'clubs',
  'calendar',
  'admin',
  'settings',
  'contact',
] as const;

export function getTabIndex(tab: NavTabId): number {
  const idx = NAV_TAB_ORDER.indexOf(tab);
  return idx === -1 ? 0 : idx;
}

/**
 * Returns +1 when navigating forward (left-to-right in tab order)
 * and -1 when navigating backward (right-to-left).
 */
export function getTabTransitionDirection(prevTab: NavTabId, nextTab: NavTabId): 1 | -1 {
  const prevIdx = getTabIndex(prevTab);
  const nextIdx = getTabIndex(nextTab);
  return nextIdx >= prevIdx ? 1 : -1;
}

export const VIEW_TRANSITION_EASE = [0.16, 1, 0.3, 1] as const;

export const NAV_SECTION_GROUPS: ReadonlyArray<{
  id: 'academic' | 'campus' | 'administration';
  label: string;
  tabs: readonly NavTabId[];
}> = [
  {
    id: 'academic',
    label: 'Academics & Records',
    tabs: ['home', 'portal', 'attendance', 'ecz', 'gamification', 'library'],
  },
  {
    id: 'campus',
    label: 'Campus & Community',
    tabs: ['chat', 'conferences', 'clubs', 'calendar'],
  },
  {
    id: 'administration',
    label: 'School System',
    tabs: ['admin', 'settings', 'contact'],
  },
];

export const viewTransitionVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 14 : -14,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.16,
      ease: VIEW_TRANSITION_EASE,
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -14 : 14,
    transition: {
      duration: 0.08,
      ease: VIEW_TRANSITION_EASE,
    },
  }),
};

