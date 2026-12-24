'use client';

import { useMemo } from 'react';
import { Bookmark, ChevronLeft, Undo2 } from 'lucide-react';
import { newSentences, sentenceHash, statusOf, type StepsApi } from '@/lib/steps';
import { sentences } from '@/lib/points';
import { RichText } from '../RichText';
import { Figure } from '../ui/Figure';
import { SectionVisual } from '../ui/SectionVisual';
import { Marked, Points, Remember } from './Points';
import { StatusTag } from './StatusTag';
import type { StepSlot, VolumeStage } from './types';

export const PRIMARY =
  'inline-flex min-h-[52px] items-center justify-center rounded-xl bg-phase px-6 text-[17px] font-bold text-onaccent transition-opacity hover:opacity-90';
export const SECONDARY =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-line px-3.5 text-[16px] font-semibold transition-colors hover:border-off';

/** The two actions at the foot of a screen: fixed to the thumb on phones, in the page on wide screens. */
export function ActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-8 lg:border-0 lg:bg-transparent lg:p-0">
      <div className="mx-auto flex max-w-[47.5rem] gap-2.5 lg:mx-0">{children}</div>
    </div>
  );
}

interface Props {
  stage: VolumeStage;
  at: number;
  api: StepsApi;
  onMark?: (stepId: string) => void;
  onStep: (step: string) => void;
  onDone: () => void;
  // Shown above and below a step's own text.
  before?: StepSlot;
  after?: StepSlot;
}

/** One step on one screen: what it is, a few short points, the takeaway, and "Got it". */
export function StepView({ stage, at, api, onMark, onStep, onDone, before, after }: Props) {
  const step = stage.steps[at];
  const { rec, saved, ready, mark, unmark, toggleSaved } = api;
  const status = statusOf(rec, step);
  const fresh = useMemo(() => newSentences(rec, step), [rec, step]);
  const isSaved = saved.includes(step.id);
  const next = stage.steps[at + 1];
  const prev = stage.steps[at - 1];
  const opening = at === 0;
  const pos = { first: opening, last: !next };
  // An older record kept no sentences, so the change is known but not where it is.
  const vague = ready && status === 'changed' && fresh.size === 0;

  const forward = () => (next ? onStep(next.id) : onDone());
  const gotIt = () => {
    if (status !== 'read') {
      mark([step]);
      onMark?.(step.id);
    }
    forward();
  };

  return (
    <>
      <section id={step.id} aria-labelledby="stage-title" className="flex flex-col gap-5">
        <header id={opening ? `${stage.idBase}-head` : undefined} className="flex flex-col gap-2.5">
          {!opening && (
            <p className="text-[15px] font-medium leading-snug text-muted">
              Stage {stage.index}. {stage.title}
            </p>
          )}
          <p className="flex flex-wrap items-center gap-2">
            <StatusTag rec={rec} step={step} ready={ready} />
            {/* The first step carries the full notice instead. */}
            {stage.draft && !opening && <span className="rounded-md border border-off px-2 py-0.5 text-[15px] font-medium leading-snug text-muted">Fact-check pending</span>}
          </p>
          <h1
            id="stage-title"
            tabIndex={-1}
            className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] [text-wrap:balance] focus:outline-none sm:text-[34px] lg:text-[40px] lg:leading-[1.1]"
          >
            {opening ? `${stage.index}. ${stage.title}` : step.title}
          </h1>
          {step.lede && (
            <p className="text-[18px] leading-[1.45] [text-wrap:pretty] lg:text-[20px]">
              {sentences(step.lede).map((s, i) => (
                <span key={i}>
                  <Marked on={fresh.has(sentenceHash(s))}>
                    <RichText text={s} />
                  </Marked>{' '}
                </span>
              ))}
            </p>
          )}
          {vague && <p className="text-[15px] text-muted">Your earlier reading record did not keep the wording, so the new lines cannot be picked out this time.</p>}
        </header>

        {before?.(stage.id, step.id, pos)}
        {step.figure && <Figure figure={step.figure} />}
        {step.visual && <SectionVisual visual={step.visual} />}
        {opening && step.points.length > 0 && <h2 className="-mb-2 text-[19px] font-bold">{step.title}</h2>}
        <Points points={step.points} fresh={fresh} />
        {step.takeaway && <Remember text={step.takeaway} fresh={fresh} />}
        {after?.(stage.id, step.id, pos)}

        {(prev || (ready && status !== 'todo')) && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 text-[15px] font-semibold text-muted">
            {prev ? (
              <button type="button" onClick={() => onStep(prev.id)} className="inline-flex min-h-11 items-center gap-1 text-left hover:text-ink">
                <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden /> Back a step
              </button>
            ) : (
              <span />
            )}
            {ready && status !== 'todo' && (
              <button type="button" onClick={() => unmark(step.id)} className="inline-flex min-h-11 items-center gap-1.5 hover:text-ink">
                <Undo2 className="h-4 w-4 shrink-0" aria-hidden /> Mark as not read
              </button>
            )}
          </div>
        )}
      </section>

      <ActionBar>
        <button type="button" aria-pressed={isSaved} onClick={() => toggleSaved(step.id)} className={`${SECONDARY} shrink-0 ${isSaved ? 'tint !border-phase' : ''}`}>
          <Bookmark className="h-[18px] w-[18px]" strokeWidth={2} fill={isSaved ? 'currentColor' : 'none'} aria-hidden />
          {isSaved ? 'Saved' : 'Revisit'}
        </button>
        <button type="button" onClick={gotIt} className={`${PRIMARY} flex-1 lg:flex-none lg:px-8`}>
          {status === 'read' ? (next ? 'Next' : 'To the end') : next ? 'Got it, next' : 'Got it, finish'}
        </button>
      </ActionBar>
    </>
  );
}
