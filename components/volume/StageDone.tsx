'use client';

import { useState } from 'react';
import { nextStep, tally, type StepsApi } from '@/lib/steps';
import { RichText } from '../RichText';
import { ActionBar, PRIMARY, READER_TITLE, SECONDARY } from './StepView';
import type { VolumeStage } from './types';

interface Props {
  volume: string;
  stage: VolumeStage;
  next: VolumeStage | null;
  api: StepsApi;
  totals: { read: number; total: number };
  ticks: boolean[];
  onToggle: (i: number) => void;
  onChecklist: () => void;
  onStep: (step: string) => void;
  onLine: () => void;
  onStage: (id: string) => void;
}

const HEAD = 'border-b border-ink pb-2 font-display text-[21px] font-semibold lg:text-[24px]';

/** The end of a chapter: what to remember, something to do, and the way on. */
export function StageDone({ volume, stage, next, api, totals, ticks, onToggle, onChecklist, onStep, onLine, onStage }: Props) {
  const { read, total } = tally(api.rec, stage.steps);
  const finished = read === total;
  const missed = finished ? undefined : nextStep(api.rec, stage.steps);
  const takeaways = stage.steps.map((s) => s.takeaway).filter((t): t is string => !!t);
  // The first few items still open when the page was reached; ticking one leaves it in place.
  const [offer] = useState(() => stage.checklist.map((_, i) => i).filter((i) => !ticks[i]).slice(0, 3));

  return (
    <>
      <div className="flex flex-col gap-9">
        <header className="flex flex-col gap-3">
          <p className="hidden text-[16px] leading-snug text-muted lg:block">
            Chapter {stage.index}: {stage.title}
          </p>
          <h1 id="stage-title" tabIndex={-1} className={READER_TITLE}>
            {finished ? `Chapter ${stage.index} is read` : `${read} of ${total} topics read in chapter ${stage.index}`}
          </h1>
          <p className="max-w-[44rem] text-[18px] leading-[1.45] text-ink/85 [text-wrap:pretty] lg:text-[20px]">
            {totals.read} of {totals.total} topics read in {volume}.
            {finished && next && ` Next is chapter ${next.index}, ${next.title}.`}
            {missed && ` Still to read: ${missed.title}.`}
          </p>
        </header>

        {takeaways.length > 0 && (
          <section>
            <h2 className={HEAD}>Remember</h2>
            <ol>
              {takeaways.map((t, i) => (
                <li key={i} className="grid grid-cols-[2.25rem_minmax(0,1fr)] border-b border-line py-3.5 text-[17px] leading-[1.5] lg:text-[18px]">
                  <span className="tabular-nums text-muted">{i + 1}</span>
                  <span className="max-w-[44rem]">
                    <RichText text={t} />
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {offer.length > 0 && (
          <section>
            <h2 className={HEAD}>Put it to work</h2>
            {offer.map((i) => (
              <label key={i} className="grid cursor-pointer grid-cols-[2.25rem_minmax(0,1fr)] border-b border-line py-3.5 text-[17px] leading-[1.5] lg:text-[18px]">
                <input
                  type="checkbox"
                  checked={ticks[i] ?? false}
                  onChange={() => onToggle(i)}
                  className="mt-[3px] h-5 w-5 accent-[rgb(var(--phase))]"
                />
                <span className="max-w-[44rem]">
                  <RichText text={stage.checklist[i]} />
                </span>
              </label>
            ))}
            <button type="button" onClick={onChecklist} className="mt-1 min-h-11 text-[16px] font-semibold text-phase underline-offset-4 hover:underline">
              See the whole checklist, {stage.checklist.length} items
            </button>
          </section>
        )}
      </div>

      <ActionBar>
        <button type="button" onClick={onLine} className={`${SECONDARY} shrink-0`}>
          All chapters
        </button>
        {missed ? (
          <button type="button" onClick={() => onStep(missed.id)} className={`${PRIMARY} flex-1 lg:flex-none lg:px-8`}>
            Read it now
          </button>
        ) : next ? (
          <button type="button" onClick={() => onStage(next.id)} className={`${PRIMARY} flex-1 lg:flex-none lg:px-8`}>
            Go to chapter {next.index}
          </button>
        ) : null}
      </ActionBar>
    </>
  );
}
