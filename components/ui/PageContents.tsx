'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ListOrdered, X } from 'lucide-react';
import type { OutlineSection } from '@/lib/outline';
import { jumpTo, prefersReducedMotion, useActiveSection } from '@/lib/useStudyState';

// The button shows a numbered section's mark as "§2 of 10".
export type PageSection = OutlineSection;

interface Props {
  // Headings of the open tab, in page order; empty for tabs without sections.
  sections: PageSection[];
}

const TOP = 'stage-title';

const BUTTON =
  'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-paper/95 px-4 text-sm font-medium text-ink shadow-lift backdrop-blur transition-[opacity,transform] focus-visible:outline-offset-2';

/**
 * Floating "where am I" control for long tabs. With sections it shows the
 * current one (e.g. "3 of 10") and opens a list to jump between them;
 * without, it is a plain back-to-top button. It appears once the reader is a
 * screen and a bit into the page, and steps aside at the foot of the page.
 */
export function PageContents({ sections }: Props) {
  const [shown, setShown] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useActiveSection(sections.map((s) => s.id));
  const numbered = sections.filter((s) => s.mark).length;
  const at = sections[current];

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const end = document.documentElement.scrollHeight - window.innerHeight - 240;
      setShown(y > window.innerHeight * 1.2 && y < end);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const go = (id: string) => {
    dialog.current?.close();
    if (id === TOP) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    else jumpTo(id);
  };
  const shy = shown ? '' : 'pointer-events-none opacity-0';

  if (sections.length === 0) {
    return (
      <button type="button" onClick={() => go(TOP)} aria-label="Back to the top" className={`${BUTTON} ${shy}`} tabIndex={shown ? 0 : -1}>
        <ArrowUp className="h-4 w-4" aria-hidden />
        Top
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={at ? `On this page, now reading: ${at.label}` : 'On this page'}
        className={`${BUTTON} ${shy}`}
        tabIndex={shown ? 0 : -1}
      >
        <ListOrdered className="h-4 w-4 text-phase" aria-hidden />
        <span className="tabular-nums">{at?.mark ? `${sections.filter((x) => x.mark).indexOf(at) + 1} of ${numbered}` : 'On this page'}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="page-contents-title"
        // A tap on the backdrop lands on the dialog itself and closes it.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[75vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-paper p-0 text-ink shadow-lift backdrop:bg-black/40 sm:bottom-6 sm:rounded-2xl"
      >
        <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="page-contents-title" className="px-2 font-display text-[20px] font-semibold">
              On this page
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} className="-mr-1 flex h-11 w-11 items-center justify-center rounded-full">
              <X className="h-5 w-5" aria-hidden />
              <span className="sr-only">Close</span>
            </button>
          </div>
          <ol className="mt-1">
            <li>
              <button type="button" onClick={() => go(TOP)} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-muted">
                <ArrowUp className="h-4 w-4 shrink-0" aria-hidden /> Top
              </button>
            </li>
            {sections.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={i === current ? 'location' : undefined}
                  className={`flex min-h-11 w-full items-center rounded-lg px-2 py-1.5 text-left leading-snug ${i === current ? 'tint font-semibold' : ''}`}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}
