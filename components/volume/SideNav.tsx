'use client';

import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { statusOf, tally, type StepsApi } from '@/lib/steps';
import type { Group, VolumeStage } from './types';

interface Props {
  title: string;
  stages: VolumeStage[];
  groups: Group[];
  api: StepsApi;
  totals: { read: number; total: number };
  current: string;
  // The open topic, when one is open.
  topic: string | null;
  onCourse: () => void;
  onStage: (stage: string) => void;
  onStep: (stage: string, step: string) => void;
}

/** Wide screens: the course's chapters stay beside the one being read, with its topics opened out. */
export function SideNav({ title, stages, groups, api, totals, current, topic, onCourse, onStage, onStep }: Props) {
  const { rec } = api;
  const box = useRef<HTMLElement>(null);
  // Keep the open topic in view inside the list.
  useEffect(() => {
    const nav = box.current;
    const el = nav?.querySelector<HTMLElement>('[aria-current="location"], [aria-current="step"]');
    if (!nav || !el) return;
    const b = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < b.top + 60 || r.bottom > b.bottom - 60) nav.scrollTop += r.top - b.top - b.height / 3;
  }, [current, topic]);

  return (
    <nav ref={box} aria-label="Chapters" className="sticky top-0 hidden h-screen overflow-y-auto border-r border-line bg-panel pb-10 pt-7 text-[15px] leading-[1.35] [scrollbar-width:thin] lg:block">
      <div className="px-6 pb-5">
        <button type="button" onClick={onCourse} className="text-left font-display text-[20px] font-semibold leading-tight underline-offset-4 hover:underline">
          {title}
        </button>
        <div className="mt-3 h-[3px] bg-line" aria-hidden>
          <div className="h-full bg-phase transition-[width] duration-500" style={{ width: `${(totals.read / totals.total) * 100}%` }} />
        </div>
        <p className="mt-2 text-muted">
          {totals.read} of {totals.total} topics read
        </p>
      </div>
      {groups.map((g) => (
        <div key={g.id} className="border-t border-line py-3">
          <h2 className="px-6 pb-1 pt-1 text-[14px] text-muted">{g.label}</h2>
          <ol>
            {stages
              .filter((s) => s.group === g.id)
              .map((s) => {
                const { read, changed, total } = tally(rec, s.steps);
                const on = s.id === current;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-current={on && !topic ? 'step' : undefined}
                      onClick={() => onStage(s.id)}
                      className="group grid min-h-9 w-full grid-cols-[1.75rem_minmax(0,1fr)_auto] items-baseline px-6 py-[7px] text-left"
                    >
                      <span className="tabular-nums text-muted">{s.index}</span>
                      <span className={`underline-offset-4 group-hover:underline ${on ? 'font-semibold' : ''}`}>{s.title}</span>
                      <span className="pl-2">
                        {changed > 0 ? (
                          <span className="changed rounded px-1 text-[14px]">{changed} updated</span>
                        ) : read === total ? (
                          <Check role="img" aria-label="Read" className="h-4 w-4 translate-y-[3px] text-phase" strokeWidth={2.5} />
                        ) : null}
                      </span>
                    </button>
                    {on && (
                      <ul className="mb-2">
                        {s.steps.map((x) => {
                          const st = statusOf(rec, x);
                          const here = x.id === topic;
                          return (
                            <li key={x.id}>
                              <button
                                type="button"
                                aria-current={here ? 'location' : undefined}
                                onClick={() => onStep(s.id, x.id)}
                                className={
                                  'group grid min-h-9 w-full grid-cols-[minmax(0,1fr)_auto] items-baseline border-l-[3px] py-[7px] pl-[calc(3.25rem-3px)] pr-6 text-left ' +
                                  (here ? 'border-phase bg-paper font-semibold' : 'border-transparent')
                                }
                              >
                                <span className={`underline-offset-4 group-hover:underline ${!here && st === 'read' ? 'text-muted' : ''}`}>
                                  {st === 'changed' ? <span className="changed rounded px-1">{x.title}</span> : x.title}
                                </span>
                                {st !== 'todo' && (
                                  <Check role="img" aria-label={st === 'read' ? 'Read' : 'Read, updated since'} className="ml-2 h-4 w-4 translate-y-[3px] text-phase" strokeWidth={2.5} />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
          </ol>
        </div>
      ))}
    </nav>
  );
}
