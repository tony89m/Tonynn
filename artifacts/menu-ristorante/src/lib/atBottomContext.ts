import { createContext, Dispatch, SetStateAction } from 'react';

/**
 * Pages use this context to report when their bottom sentinel is visible.
 * App.tsx provides the setter; Navigation reads the resulting `atBottom` state.
 */
export const AtBottomContext = createContext<Dispatch<SetStateAction<boolean>>>(() => {});
