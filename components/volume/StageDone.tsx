'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { nextStep, tally, type StepsApi } from '@/lib/steps';
import { RichText } from '../RichText';
import { ActionBar, PRIMARY, SECONDARY } from './StepView';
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

/** The end of a stage: what to remember, something to do, and the way on. */
export function StageDone({ volume, stage, next, api, totals, ticks, onToggle, onChecklist, onStep, onLine, onStage }: Props) {
  const { read, total } = tally(api.rec, stage.steps);
  const finished = read === total;
  const missed = finished ? undefined : nextStep(api.rec, stage.steps);
  const takeaways = stage.steps.map((s) => s.takeaway).filter((t): t is string => !!t);
  // The first few items still open when the page was reached; ticking one leaves it in place.
  const [offer] = useState(() => stage.checklist.map((_, i) => i).filter((i) => !ticks[i]).slice(0, 3));

  return (
    <>
      <div className="flex flex-col gap-6 pt-2">
        <header className="flex flex-col gap-3.5">
          <span
            className={`flex h-14 w-14 items-center justify-center rounded-full ${finished ? 'bg-phase text-onaccent' : 'border-4 border-off bg-panel'}`}
            style={finished ? undefined : { background: `conic-gradient(rgb(var(--phase)) ${(read / total) * 100}%, rgb(var(--panel)) 0)` }}
          >
            {finished && <Check className="h-8 w-8" strokeWidth={2.4} aria-hidden />}
          </span>
          <h1 id="stage-title" tabIndex={-1} className="text-[29px] font-bold leading-[1.14] tracking-[-0.02em] [text-wrap:balance] focus:outline-none lg:text-[40px]">
            {finished ? `Stage ${stage.index} is read` : `${read} of ${total} steps read in stage ${stage.index}`}
          </h1>
          <p className="text-[17px] leading-normal [text-wrap:pretty]">
            {totals.read} of {totals.total} steps read in {volume}.
            {finished && next && ` Next time you open the portal, it starts at stage ${next.index}.`}
            {missed && ` Still to read: ${missed.title}.`}
          </p>
        </header>

        {takeaways.length > 0 && (
          <section className="rounded-2xl bg-panel px-4 py-[18px]">
            <h2 className="text-[18px] font-bold">Remember</h2>
            <ol className="mt-3 list-decimal space-y-2.5 pl-[22px] text-[16px] leading-[1.45]">
              {takeaways.map((t, i) => (
                <li key={i} className="pl-1">
                  <RichText text={t} />
                </li>
              ))}
            </ol>
          </section>
        )}

        {offer.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-[18px] font-bold">Put it to work</h2>
            {offer.map((i) => (
              <label key={i} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl bg-panel px-3.5 py-3 leading-[1.4]">
                <input
                  type="checkbox"
                  checked={ticks[i] ?? false}
                  onChange={() => onToggle(i)}
                  className="mt-px h-[22px] w-[22px] shrink-0 accent-[rgb(var(--phase))]"
                />
                <span>
                  <RichText text={stage.checklist[i]} />
                </span>
              </label>
            ))}
            <button type="button" onClick={onChecklist} className="min-h-11 self-start text-[15px] font-semibold text-phase">
              The whole checklist, {stage.checklist.length} items
            </button>
          </section>
        )}
      </div>

      <ActionBar>
        <button type="button" onClick={onLine} className={`${SECONDARY} shrink-0 px-[18px]`}>
          All stages
        </button>
        {missed ? (
          <button type="button" onClick={() => onStep(missed.id)} className={`${PRIMARY} flex-1 lg:flex-none lg:px-8`}>
            Read it now
          </button>
        ) : next ? (
          <button type="button" onClick={() => onStage(next.id)} className={`${PRIMARY} flex-1 lg:flex-none lg:px-8`}>
            On to stage {next.index}
          </button>
        ) : null}
      </ActionBar>
    </>
  );
}
