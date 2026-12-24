'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Browser storage is a per-viewer convenience: every read and write is
// guarded, values are shape-checked (other sites on the same github.io
// origin share storage), and the pages work the same without it.
export function load(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // private mode or blocked storage: keep in memory only
  }
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

export const visitedKey = (module: string) => `learning:${module}:visited`;
export const lastKey = (module: string) => `learning:${module}:last`;

export function loadVisited(module: string): string[] {
  return strings(load(visitedKey(module)));
}

export function loadLast(module: string): { stage: string; tab: string; at: number } | null {
  const v = load(lastKey(module)) as { stage?: unknown; tab?: unknown; at?: unknown } | null;
  return v && typeof v.stage === 'string'
    ? { stage: v.stage, tab: typeof v.tab === 'string' ? v.tab : '', at: typeof v.at === 'number' ? v.at : 0 }
    : null;
}

export function loadTicks(key: string, size: number): boolean[] {
  const v = load(key);
  const row = Array.isArray(v) ? v : [];
  return Array.from({ length: size }, (_, i) => row[i] === true);
}

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Stages this browser has opened, for the "visited" marks. */
export function useVisited(module: string, current: string | null) {
  const [visited, setVisited] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setVisited(new Set(loadVisited(module)));
  }, [module]);

  useEffect(() => {
    if (!current) return;
    setVisited((prev) => {
      if (prev.has(current)) return prev;
      const next = new Set(prev).add(current);
      save(visitedKey(module), Array.from(next));
      return next;
    });
  }, [module, current]);

  return visited;
}

/**
 * Checklist ticks for every stage of a module. Keys match the format used
 * before the redesign (`<prefix>:<stageId>`) so saved ticks carry over.
 */
export function useChecklists(prefix: string, sizes: Record<string, number>) {
  const [ticks, setTicks] = useState<Record<string, boolean[]>>({});
  const sizesRef = useRef(sizes);

  useEffect(() => {
    const loaded: Record<string, boolean[]> = {};
    for (const [id, size] of Object.entries(sizesRef.current)) loaded[id] = loadTicks(`${prefix}:${id}`, size);
    setTicks(loaded);
  }, [prefix]);

  const toggle = useCallback(
    (id: string, i: number) => {
      setTicks((prev) => {
        const size = sizesRef.current[id] ?? 0;
        const row = prev[id] ?? Array(size).fill(false);
        const nextRow = row.map((v, j) => (j === i ? !v : v));
        save(`${prefix}:${id}`, nextRow);
        return { ...prev, [id]: nextRow };
      });
    },
    [prefix]
  );

  // Untick every list under this prefix.
  const reset = useCallback(() => {
    const cleared: Record<string, boolean[]> = {};
    for (const [id, size] of Object.entries(sizesRef.current)) {
      cleared[id] = Array(size).fill(false);
      save(`${prefix}:${id}`, cleared[id]);
    }
    setTicks(cleared);
  }, [prefix]);

  return [ticks, toggle, reset] as const;
}

// Below lg a 60px bar sticks to the top of a stage.
const WIDE = '(min-width: 1024px)';

/** Scrolls a heading or card to the top of the reading area, clear of the bar. */
export function scrollToElement(el: HTMLElement) {
  const offset = window.matchMedia(WIDE).matches ? 32 : 76;
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: Math.max(0, top - offset), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/**
 * Scrolls to an element by id and, for a section, moves focus to its heading
 * so keyboard and screen reader users land there too.
 */
export function jumpTo(id: string, focus = true): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  // A link to a closed card (a provision) opens it.
  if (el instanceof HTMLDetailsElement) el.open = true;
  scrollToElement(el);
  if (focus) {
    const heading = el.querySelector<HTMLElement>('h2, h3, h4') ?? el;
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  return true;
}

/**
 * Index of the section being read: the last one whose top has passed a third
 * of the way down the viewport, or -1 above the first.
 */
export function useActiveSection(ids: string[]): number {
  const [current, setCurrent] = useState(-1);
  const latest = useRef(ids);
  latest.current = ids;
  const key = ids.join('|');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let at = -1;
      latest.current.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) at = i;
      });
      setCurrent(at);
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
  }, [key]);
  return current;
}
