import React from 'react';

/**
 * Provides navigation helpers to any component in the tree.
 * - navigateTo(pageIndex): move to a main page by index
 * - openSpecial(): open the Special menu overlay
 * - openWines(): open the Wine list overlay
 * - openBeverages(): open the Cocktail & Bevande overlay
 */
export interface NavigationContextValue {
  navigateTo: (page: number) => void;
  openSpecial: () => void;
  openWines: () => void;
  openBeverages: () => void;
}

export const NavigationContext = React.createContext<NavigationContextValue | null>(null);

/** Returns the navigateTo function, or a no-op if not inside the provider. */
export function useNavigateTo(): (page: number) => void {
  const ctx = React.useContext(NavigationContext);
  return ctx?.navigateTo ?? (() => {});
}

/** Returns the openSpecial function, or a no-op if not inside the provider. */
export function useOpenSpecial(): () => void {
  const ctx = React.useContext(NavigationContext);
  return ctx?.openSpecial ?? (() => {});
}

/** Returns the openWines function, or a no-op if not inside the provider. */
export function useOpenWines(): () => void {
  const ctx = React.useContext(NavigationContext);
  return ctx?.openWines ?? (() => {});
}

/** Returns the openBeverages function, or a no-op if not inside the provider. */
export function useOpenBeverages(): () => void {
  const ctx = React.useContext(NavigationContext);
  return ctx?.openBeverages ?? (() => {});
}

/**
 * The ordered list of main page IDs (not including home or special).
 * Special is now an overlay, not part of the main navigation flow.
 */
export const MAIN_PAGE_IDS = ['cover', 'main', 'additions', 'allergens'] as const;
export type MainPageId = typeof MAIN_PAGE_IDS[number];

/** Resolve a targetPageId to an absolute page index. Returns -1 if unknown. */
export function resolveTargetPage(targetPageId: string, homeEnabled: boolean): number {
  const offset = homeEnabled ? 1 : 0;
  const idx = (MAIN_PAGE_IDS as readonly string[]).indexOf(targetPageId);
  return idx >= 0 ? idx + offset : -1;
}
