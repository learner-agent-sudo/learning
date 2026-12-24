'use client';

// The reading record: which topics of a chapter the reader has marked as read,
// kept in this browser. A step's text is hashed when it is read, sentence by
// sentence, so a later correction shows as "changed" with the new sentences
// picked out. Nothing leaves the browser.

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { pointLines, sentences } from './points';
import { currentHash, currentParts } from './reworded';
import { dayNumber, dayToDate, loadSeen, seenKey } from './seen';
import type { Step, StepRef } from './stepBuild';
import { hashText, plainText } from './text';
import { load, save } from './useStudyState';

export type { Step, StepRef };

export type StepStatus = 'todo' | 'read' | 'changed';

// ---- the record -----------------------------------------------------------

interface Entry {
  hash: string;
  day: number;
  // Six hex characters per sentence, joined; absent in entries from the older record.
  parts?: string;
}

export type StepRecord = Record<string, Entry>;

export const stepsKey = (module: string) => `learning:${module}:steps:v1`;
export const savedKey = (module: string) => `learning:${module}:saved:v1`;
const STEPS_EVENT = 'learning-steps';

/** Six characters per sentence: enough to tell an old sentence from a new one. */
export const sentenceHash = (s: string) => hashText(plainText(s)).slice(0, 6);

function partsOf(s: Step): string {
  const lines = [...(s.lede ? sentences(s.lede) : []), ...s.points.flatMap(pointLines), ...(s.takeaway ? sentences(s.takeaway) : [])];
  return lines.map(sentenceHash).join('');
}

const isDay = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isHash = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}$/.test(v);

export function loadSteps(module: string): StepRecord {
  const raw = load(stepsKey(module));
  const out: StepRecord = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [id, e] of Object.entries(raw as Record<string, unknown>)) {
      if (id.length > 200 || !Array.isArray(e) || !isHash(e[0]) || !isDay(e[1])) continue;
      out[id] = { hash: currentHash(e[0]), day: e[1], parts: typeof e[2] === 'string' && /^([0-9a-f]{6})*$/.test(e[2]) ? currentParts(e[2]) : undefined };
    }
    return out;
  }
  // First visit since steps came in: start from the sections the software IP
  // volume already recorded as read, rather than from nothing.
  if (load(seenKey(module)) === null) return out;
  for (const [id, [hash, day]] of Object.entries(loadSeen(module))) {
    if (/-(key|s\d+)$/.test(id) && !id.includes('-prov-')) out[id] = { hash, day };
  }
  return out;
}

export const loadSaved = (module: string): string[] => {
  const v = load(savedKey(module));
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 500) : [];
};

function announce(module: string) {
  try {
    window.dispatchEvent(new CustomEvent(STEPS_EVENT, { detail: module }));
  } catch {
    // a sandbox that blocks events: this component still updates itself
  }
}

function storeSteps(module: string, rec: StepRecord) {
  save(stepsKey(module), Object.fromEntries(Object.entries(rec).map(([id, e]) => [id, e.parts ? [e.hash, e.day, e.parts] : [e.hash, e.day]])));
  announce(module);
}

export function statusOf(rec: StepRecord, s: StepRef): StepStatus {
  const e = rec[s.id];
  return !e ? 'todo' : e.hash === s.hash ? 'read' : 'changed';
}

/** Read counts for a run of steps; a changed step still counts as read. */
export function tally(rec: StepRecord, steps: StepRef[]): { read: number; changed: number; total: number } {
  let read = 0;
  let changed = 0;
  for (const s of steps) {
    const st = statusOf(rec, s);
    if (st !== 'todo') read++;
    if (st === 'changed') changed++;
  }
  return { read, changed, total: steps.length };
}

/** The step to open next: the first one not read yet, else the first that changed. */
export function nextStep(rec: StepRecord, steps: StepRef[]): StepRef | undefined {
  return steps.find((s) => statusOf(rec, s) === 'todo') ?? steps.find((s) => statusOf(rec, s) === 'changed');
}

/** "3 Nov", from a stored day number. */
export function dayLabel(day: number): string {
  return new Date(`${dayToDate(day)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** Sentences of a step that were not there when it was read; empty when that is not known. */
export function newSentences(rec: StepRecord, s: Step): Set<string> {
  const e = rec[s.id];
  if (!e?.parts || e.hash === s.hash) return new Set();
  const old = new Set(e.parts.match(/.{6}/g) ?? []);
  const now = partsOf(s).match(/.{6}/g) ?? [];
  return new Set(now.filter((h) => !old.has(h)));
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The record of one volume, live across the components that show it. */
export function useSteps(module: string) {
  const [state, setState] = useState<{ rec: StepRecord; saved: string[]; ready: boolean }>({ rec: {}, saved: [], ready: false });

  useIsoLayoutEffect(() => {
    const read = () => setState({ rec: loadSteps(module), saved: loadSaved(module), ready: true });
    // Fix the starting point once, so later browsing alone never marks a step.
    if (load(stepsKey(module)) === null) storeSteps(module, loadSteps(module));
    read();
    const onEvent = (e: Event) => (e as CustomEvent).detail === module && read();
    // Another tab of the same browser.
    const onStorage = (e: StorageEvent) => (e.key === stepsKey(module) || e.key === savedKey(module)) && read();
    window.addEventListener(STEPS_EVENT, onEvent);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(STEPS_EVENT, onEvent);
      window.removeEventListener('storage', onStorage);
    };
  }, [module]);

  const mark = useCallback(
    (steps: Step[]) => {
      const rec = { ...loadSteps(module) };
      for (const s of steps) rec[s.id] = { hash: s.hash, day: dayNumber(), parts: partsOf(s) };
      setState((p) => ({ ...p, rec }));
      storeSteps(module, rec);
    },
    [module]
  );

  const unmark = useCallback(
    (id: string) => {
      const rec = { ...loadSteps(module) };
      delete rec[id];
      setState((p) => ({ ...p, rec }));
      storeSteps(module, rec);
    },
    [module]
  );

  const toggleSaved = useCallback(
    (id: string) => {
      const now = loadSaved(module);
      const saved = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
      setState((p) => ({ ...p, saved }));
      save(savedKey(module), saved);
      announce(module);
    },
    [module]
  );

  return { ...state, mark, unmark, toggleSaved };
}

export type StepsApi = ReturnType<typeof useSteps>;
