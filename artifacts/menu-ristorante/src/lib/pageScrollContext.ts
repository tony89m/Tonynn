import { createContext, Dispatch, SetStateAction } from 'react';

export interface PageScrollCtx {
  /** Called by BottomSentinel — true when page bottom is visible */
  setAtBottom: Dispatch<SetStateAction<boolean>>;
  /** Called by TopSentinel — true when page top is visible (not scrolled) */
  setAtTop: Dispatch<SetStateAction<boolean>>;
  /** Each page registers its scroll container so App can call scrollTo(0) */
  registerScrollEl: (el: HTMLDivElement | null) => void;
}

export const PageScrollContext = createContext<PageScrollCtx>({
  setAtBottom: () => {},
  setAtTop: () => {},
  registerScrollEl: () => {},
});
