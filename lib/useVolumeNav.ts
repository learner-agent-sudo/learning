'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { jumpTo, lastKey, save } from './useStudyState';

export interface Place {
  // The volume's line of stages, or one stage.
  view: 'line' | 'stage';
  stage: string;
  tab: string;
  // On the first tab, the step being read; null means "wherever the reader is up to".
  step: string | null;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function decode(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return '';
  }
}

const SAFE = /^[\w-]{1,160}$/;

function hashOf(p: Place, first: string): string {
  const parts = [p.stage];
  if (p.tab !== first) parts.push(p.tab);
  else if (p.step) parts.push(first, p.step);
  return `#${parts.map(encodeURIComponent).join('/')}`;
}

/**
 * Where the reader is in a volume, mirrored in the address: nothing for the
 * line, `#stage` for a stage, `#stage/tab` for one of its tabs and
 * `#stage/tab/id` for a step (first tab) or a section (the others). Opening a
 * stage from the line adds one history entry; moving about inside it does not,
 * so Back always returns to the line.
 */
export function useVolumeNav(module: string, ids: string[], tabs: string[]) {
  const [place, setPlace] = useState<Place>({ view: 'line', stage: ids[0], tab: tabs[0], step: null });
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const current = useRef(place);
  current.current = place;

  useIsoLayoutEffect(() => {
    const read = () => {
      const [stage, tab = '', third = ''] = window.location.hash.slice(1).split('/').map(decode);
      const id = SAFE.test(third) ? third : null;
      if (!ids.includes(stage)) {
        setPlace((p) => ({ ...p, view: 'line' }));
      } else {
        const t = tabs.includes(tab) ? tab : tabs[0];
        setPlace({ view: 'stage', stage, tab: t, step: t === tabs[0] ? id : null });
        setSection(t === tabs[0] ? null : id);
      }
      setReady(true);
    };
    read();
    window.addEventListener('hashchange', read);
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener('hashchange', read);
      window.removeEventListener('popstate', read);
    };
  }, [ids, tabs]);

  const go = useCallback(
    (stage: string, tab: string = tabs[0], third?: string) => {
      const from = current.current;
      const onFirst = tab === tabs[0];
      const next: Place = { view: 'stage', stage, tab, step: onFirst ? (third ?? null) : null };
      setPlace(next);
      setSection(onFirst ? null : (third ?? null));
      try {
        if (from.view === 'line') history.pushState({ fromLine: true }, '', hashOf(next, tabs[0]));
        else history.replaceState({ fromLine: history.state?.fromLine === true }, '', hashOf(next, tabs[0]));
      } catch {
        // sandboxed frames may refuse history writes
      }
    },
    [tabs]
  );

  const close = useCallback(() => {
    try {
      if (history.state?.fromLine === true) {
        history.back();
        return;
      }
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      // as above
    }
    setPlace((p) => ({ ...p, view: 'line' }));
  }, []);

  // Remembered for the home page's "continue" card.
  useEffect(() => {
    if (ready && place.view === 'stage') save(lastKey(module), { stage: place.stage, tab: place.tab, at: Date.now() });
  }, [module, ready, place.view, place.stage, place.tab, place.step]);

  // Scroll to a linked section once its tab has rendered.
  useEffect(() => {
    if (!ready || !section) return;
    let tries = 0;
    let frame = 0;
    const attempt = () => {
      if (jumpTo(section, true) || tries++ > 40) setSection(null);
      else frame = requestAnimationFrame(attempt);
    };
    frame = requestAnimationFrame(attempt);
    return () => cancelAnimationFrame(frame);
  }, [ready, place.stage, place.tab, section]);

  return { place, ready, section, go, close };
}
