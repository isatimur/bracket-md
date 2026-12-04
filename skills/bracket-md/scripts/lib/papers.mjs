// Paper sizes in millimetres, portrait. Brackets print landscape unless asked otherwise.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
  a3: { w: 297, h: 420, label: 'A3' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
export const ORIENTATIONS = ['landscape', 'portrait'];
export const DEFAULT_ORIENTATION = 'landscape';

/** The page in millimetres, turned to the chosen orientation. */
export function pageSize(paperId, orientation = DEFAULT_ORIENTATION) {
  const p = PAPERS[paperId];
  return orientation === 'portrait' ? { w: p.w, h: p.h } : { w: p.h, h: p.w };
}
