import { createContext } from 'react';

/** Height of the bottom bar, not counting the phone's own bottom inset. */
export const TAB_BAR_HEIGHT = 66;
export const CONNECT_SIZE = 64;

/**
 * Extra space pages leave at the bottom, so the raised Connect button does not cover their
 * last item. It is 0 outside the tabs.
 */
export const TabClearanceContext = createContext(0);
