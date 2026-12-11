import { create } from 'zustand';

/** What the guided tutorial is pointing at on the map. Separate from hints. */
export interface CoachMarks {
  mark: { cells: number[]; style: 'area' | 'object' } | null;
  cands: number[];
  /** True while the tutorial shows a teaching card: the timer is paused. */
  teaching: boolean;
  set(m: Partial<Omit<CoachMarks, 'set'>>): void;
}

export const useCoach = create<CoachMarks>()((set) => ({
  mark: null,
  cands: [],
  teaching: false,
  set: (m) => set(m),
}));
