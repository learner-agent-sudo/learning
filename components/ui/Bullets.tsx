'use client';

import { sectionId } from '@/lib/outline';
import { newSentences, statusOf, type Step } from '@/lib/steps';
import { Check, Undo2 } from 'lucide-react';
import { RichText } from '../RichText';
import { Points, Remember } from '../volume/Points';
import { StatusTag } from '../volume/StatusTag';
import { useStepsApi } from '../volume/StepsContext';
import { Figure, type FigureData } from './Figure';
import { SectionVisual, type SectionVisualData } from './SectionVisual';

export interface PointSection {
  heading: string;
  // Opening sentence that frames the section, shown above the bullets.
  lede?: string;
  points: string[];
  // The section's conclusion or the action it calls for, shown after the bullets.
  takeaway?: string;
  // An illustration, shown above the section's visual.
  figure?: FigureData;
  visual?: SectionVisualData;
}

/** Plain bullets, for the tools. */
export function BulletList({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={'space-y-2.5 ' + className}>
      {items.map((t, i) => (
        <li key={`${i}-${t.slice(0, 24)}`} className="relative pl-5 leading-normal">
          <span aria-hidden className="absolute left-0.5 top-[0.55em] h-1.5 w-1.5 rounded-full bg-phase" />
          <RichText text={t} />
        </li>
      ))}
    </ul>
  );
}

export { sectionId };

/**
 * Headed groups of points on one page. With `steps`, each group carries its
 * own reading status and a "Got it" button.
 */
export function SectionedPoints({
  sections,
  idPrefix,
  steps,
  before,
  onMark,
}: {
  sections: PointSection[];
  idPrefix?: string;
  steps?: Step[];
  // Shown at the top of a section, above its heading (index from 0).
  before?: (i: number) => React.ReactNode;
  onMark?: (stepId: string) => void;
}) {
  const api = useStepsApi();
  return (
    <div className="space-y-11">
      {sections.map((s, i) => {
        const step = api && steps?.[i];
        const fresh = step ? newSentences(api.rec, step) : undefined;
        const status = step ? statusOf(api.rec, step) : undefined;
        return (
          <section key={s.heading} id={steps?.[i]?.id ?? (idPrefix && sectionId(idPrefix, i))} className="flex flex-col gap-4">
            {before?.(i)}
            <div className="flex flex-col gap-2">
              {step && (
                <p>
                  <StatusTag rec={api.rec} step={step} ready={api.ready} />
                </p>
              )}
              <h3 className="text-[22px] font-bold leading-tight tracking-[-0.01em] [text-wrap:balance]">{s.heading}</h3>
              {s.lede && (
                <p className="text-[17px] leading-[1.45] [text-wrap:pretty]">
                  <RichText text={s.lede} />
                </p>
              )}
            </div>
            {s.figure && <Figure figure={s.figure} />}
            {s.visual && <SectionVisual visual={s.visual} />}
            <Points points={s.points} fresh={fresh} />
            {s.takeaway && <Remember text={s.takeaway} fresh={fresh} />}
            {step && (
              <button
                type="button"
                onClick={() => {
                  if (status === 'read') api.unmark(step.id);
                  else {
                    api.mark([step]);
                    onMark?.(step.id);
                  }
                }}
                className={
                  'inline-flex min-h-12 items-center gap-2 self-start rounded-xl px-5 text-[16px] font-bold ' +
                  (status === 'read' ? 'border-2 border-line font-semibold text-muted' : 'bg-phase text-onaccent')
                }
              >
                {status === 'read' ? <Undo2 className="h-4 w-4" aria-hidden /> : <Check className="h-5 w-5" strokeWidth={2.6} aria-hidden />}
                {status === 'read' ? 'Mark as not read' : 'Got it'}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[19px] font-bold leading-tight">{children}</h2>
      {aside}
    </div>
  );
}
