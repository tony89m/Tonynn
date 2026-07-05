import React from 'react';

/**
 * Provides a `navigateTo(pageIndex)` function to any component in the tree,
 * including PageHome which needs to trigger navigation without being wired
 * through props.
 */
export const NavigationContext = React.createContext<((page: number) => void) | null>(null);

/** Returns the navigateTo function, or a no-op if not inside the provider. */
export function useNavigateTo(): (page: number) => void {
  const ctx = React.useContext(NavigationContext);
  return ctx ?? (() => {});
}

/**
 * The ordered list of main page IDs (not including the home page).
 * Position in this array + 1 gives the page index when the home page is enabled.
 */
export const MAIN_PAGE_IDS = ['cover', 'main', 'additions', 'special'] as const;
export type MainPageId = typeof MAIN_PAGE_IDS[number];

/** Resolve a targetPageId to an absolute page index. Returns -1 if unknown. */
export function resolveTargetPage(targetPageId: string, homeEnabled: boolean): number {
  const offset = homeEnabled ? 1 : 0;
  const idx = (MAIN_PAGE_IDS as readonly string[]).indexOf(targetPageId);
  return idx >= 0 ? idx + offset : -1;
}
