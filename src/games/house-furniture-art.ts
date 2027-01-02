// Small line illustrations keep each selectable object legible in the floor plan.
const outlines: Record<string, string> = {
  sofa: 'M6 16V9a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v7M4 13h2l2 3h8l2-3h2v6H4zm2 6v2m12-2v2',
  table: 'M3 8h18v3H3zm3 3v9m12-9v9',
  chair: 'M7 4h10v10H7zm0 10h10v3H7zm0 3v4m10-4v4',
  bed: 'M3 5v15m18-4v4M3 16h18v-4a2 2 0 0 0-2-2H9v6M4 8h5v4H4',
  cupboard: 'M5 3h14v17H5zm7 0v17m-3-9h1m4 0h1M7 20v2m10-2v2',
  fridge: 'M6 3h12v18H6zm0 7h12M9 6v2m0 5v4',
  sink: 'M3 12h18l-3 6H6zm8 0V6a3 3 0 0 1 6 0v1m-2 0h4',
  shower: 'M5 21V6a3 3 0 0 1 6 0v2m-2 3a4 4 0 0 1 8 0zm2 3v2m3-2v2m3-2v2',
  mirror: 'M7 3h10l3 4v10l-3 4H7l-3-4V7zm1 9 4-4m0 7 4-4',
  keys: 'M9 3a4 4 0 1 0 3 7l8 8v3h-3v-3h-3l-4-4M7 7h.01',
  window: 'M4 3h16v18H4zm8 0v18M4 12h16',
  lamp: 'M8 4h8l3 9H5zm4 9v7m-5 1h10',
};

export function houseFurnitureArt(id: string): string {
  const outline = outlines[id];
  return outline ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${outline}"/></svg>` : '';
}
