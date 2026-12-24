'use client';

import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { nextStep, statusOf, tally, type StepsApi } from '@/lib/steps';
import { MarginSection, RuleFill } from '../ui/MarginSection';
import type { Group, VolumeStage } from './types';

interface Props {
  stages: VolumeStage[];
  groups: Group[];
  api: StepsApi;
  visited: Set<string>;
  // The chapter to open out at first: where the reader is up to.
  current?: string;
  onStage: (stage: string) => void;
  onStep: (stage: string, step: string) => void;
  onTab: (stage: string, tab: string) => void;
}

export const chapterId = (stage: string) => `chapter-${stage}`;

/** The course's table of contents: its parts in the margin, every chapter with how much of it is read. */
export function Contents({ stages, groups, api, visited, current, onStage, onStep, onTab }: Props) {
  // Chapters the reader has opened out or closed by hand.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <div className="flex flex-col gap-9 lg:gap-14">
      {groups.map((g) => (
        <MarginSection key={g.id} title={g.label}>
          <ol>
            {stages
              .filter((s) => s.group === g.id)
              .map((s) => (
                <Chapter
                  key={s.id}
                  stage={s}
                  api={api}
                  visited={visited.has(s.id)}
                  open={open[s.id] ?? s.id === current}
                  onToggle={(on) => setOpen((o) => ({ ...o, [s.id]: on }))}
                  onStage={onStage}
                  onStep={onStep}
                  onTab={onTab}
                />
              ))}
          </ol>
        </MarginSection>
      ))}
    </div>
  );
}

function Chapter({ stage, api, visited, open, onToggle, onStage, onStep, onTab }: {
  stage: VolumeStage;
  api: StepsApi;
  visited: boolean;
  open: boolean;
  onToggle: (on: boolean) => void;
} & Pick<Props, 'onStage' | 'onStep' | 'onTab'>) {
  const { rec, mark } = api;
  const count = tally(rec, stage.steps);
  const upNext = count.read ? nextStep(rec, stage.steps)?.id : undefined;
  const panel = `topics-${stage.id}`;
  const status =
    count.read === count.total ? (
      <span className="inline-flex items-center gap-1.5 font-semibold text-phase">
        <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden /> Read
      </span>
    ) : count.read ? (
      <span className="font-semibold tabular-nums">
        {count.read} of {count.total} read
      </span>
    ) : (
      <span className="text-muted">
        {count.total} topics{visited && ', opened before'}
      </span>
    );

  return (
    <li id={chapterId(stage.id)} className="relative border-b border-line">
      <div className="flex items-start">
        <button type="button" onClick={() => onStage(stage.id)} className="group grid min-w-0 flex-1 grid-cols-[2.25rem_minmax(0,1fr)] py-[15px] text-left lg:grid-cols-[3rem_minmax(0,1fr)_10.5rem] lg:items-baseline lg:py-[18px]">
          <span className="text-[17px] tabular-nums leading-[1.35] text-muted lg:text-[18px]">{stage.index}</span>
          <span className="min-w-0">
            <span className="block text-[18px] font-semibold leading-[1.35] underline-offset-4 group-hover:underline lg:text-[19px]">{stage.title}</span>
            {stage.note && <span className="mt-0.5 block text-[15px] leading-snug text-muted">{stage.note}</span>}
          </span>
          <span className="col-start-2 mt-0.5 text-[15px] leading-snug lg:col-start-3 lg:mt-0 lg:text-[16px]">
            {status}
            {count.changed > 0 && <span className="changed ml-2 rounded px-1.5">{count.changed} updated</span>}
          </span>
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? panel : undefined}
          aria-label={`${open ? 'Hide' : 'Show'} the topics in ${stage.title}`}
          onClick={() => onToggle(!open)}
          className="-mr-2.5 mt-[5px] flex h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-ink lg:mt-2"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      {open && (
        <div id={panel} className="pb-6 pl-9 lg:pl-12">
          {stage.blurb && <p className="mb-2 max-w-[42rem] text-[16px] leading-normal text-muted [text-wrap:pretty] lg:text-[17px]">{stage.blurb}</p>}
          <ul>
            {stage.steps.map((s) => {
              const st = statusOf(rec, s);
              return (
                <li key={s.id}>
                  <button type="button" onClick={() => onStep(stage.id, s.id)} className="group flex min-h-11 w-full items-center gap-3 py-1.5 text-left text-[16px] leading-[1.35] lg:text-[17px]">
                    <span className={`min-w-0 flex-1 underline-offset-4 group-hover:underline ${s.id === upNext ? 'font-semibold' : st === 'read' ? 'text-muted' : ''}`}>
                      {st === 'changed' ? <span className="changed rounded px-1">{s.title}</span> : s.title}
                    </span>
                    {s.id === upNext && st === 'todo' && <span className="shrink-0 text-[15px] font-semibold text-phase">Up next</span>}
                    {st !== 'todo' && <Check role="img" aria-label={st === 'read' ? 'Read' : 'Read, updated since'} className="h-4 w-4 shrink-0 text-phase" strokeWidth={2.5} />}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 border-t border-line pt-2 text-[15px]">
            {stage.tabs.slice(1).map((t) => (
              <button key={t.id} type="button" onClick={() => onTab(stage.id, t.id)} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-phase underline-offset-4 hover:underline">
                {t.label}
                {t.count !== undefined && <span className="font-normal text-muted">{t.count}</span>}
              </button>
            ))}
            {count.read < count.total && (
              <button
                type="button"
                onClick={() => mark(stage.steps.filter((s) => statusOf(rec, s) !== 'read'))}
                className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:text-ink hover:underline lg:ml-auto"
              >
                Mark the chapter as read
              </button>
            )}
          </div>
        </div>
      )}
      <RuleFill {...count} />
    </li>
  );
}
