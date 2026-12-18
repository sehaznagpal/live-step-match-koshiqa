import { createContext } from 'react';

export type TabId = 'basics' | 'score' | 'shoe' | 'live' | 'rules';
export type GuideAt = { tab: TabId; step: number };

/* lets any part of the live screen open the guide where it matters */
export const GuideContext = createContext<(tab: TabId, step?: number) => void>(() => {});
