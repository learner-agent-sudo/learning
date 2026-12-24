// Shared look for collapsible cards (clause cards, provision cards).
export const CARD =
  'group relative overflow-hidden rounded-lg border border-line bg-paper';
// The focus ring is inset because the card clips anything outside it.
export const SUMMARY =
  'flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-module [&::-webkit-details-marker]:hidden';
export const CHEVRON =
  'h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-90';
export const TITLE = 'flex-1 text-[17px] font-semibold leading-snug';
export const PILL_BASE =
  'shrink-0 rounded-md px-2 py-0.5 text-[14px] font-medium';
export const BODY = 'border-t border-line px-4 pb-4 pt-3';
export const INNER_DISCLOSURE =
  'mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-off px-3.5 text-[15px] font-semibold text-ink focus-visible:outline-offset-1 [&::-webkit-details-marker]:hidden';
// Coloured edge marking a card's type; it sits inside <summary> so it shows
// while the card is closed.
export const EDGE = 'pointer-events-none absolute inset-y-0 left-0 w-1';
// Filter chip; the selected one is filled.
export const chipClass = (on: boolean) =>
  'inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-[15px] font-medium focus-visible:outline-offset-1 ' +
  (on ? 'border-ink bg-ink text-paper' : 'border-line text-ink');
// A closed card's arrow, at its right edge; it turns when the card opens.
export const ARROW = 'h-5 w-5 shrink-0 self-start transition-transform group-open:rotate-180';
// What kind of source a card holds.
export const TAG = 'inline-block rounded-md border border-off px-1.5 text-[14px] font-medium leading-[1.45] text-muted';
