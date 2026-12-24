'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { pointLines, splitPoint } from '@/lib/points';
import { sentenceHash } from '@/lib/steps';
import { load, save } from '@/lib/useStudyState';
import { RichText } from '../RichText';

const DETAIL_KEY = 'learning:detail';
const DETAIL_EVENT = 'learning-detail';

/** Whether the reader wants every point opened out; kept in this browser. */
export function useDetail(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(load(DETAIL_KEY) === true);
    read();
    window.addEventListener(DETAIL_EVENT, read);
    return () => window.removeEventListener(DETAIL_EVENT, read);
  }, []);
  const set = (v: boolean) => {
    setOn(v);
    save(DETAIL_KEY, v);
    window.dispatchEvent(new Event(DETAIL_EVENT));
  };
  return [on, set];
}

/** Text that is new since the reader last marked the step. */
export function Marked({ on, children }: { on: boolean; children: React.ReactNode }) {
  return on ? <mark className="changed">{children}</mark> : <>{children}</>;
}

const STATUS = /^(reported|drafting inference|good practice)/;

function Cite({ text }: { text: string }) {
  return (
    <p className="mt-0.5 text-[15px] leading-snug text-muted">
      <RichText text={STATUS.test(text) ? text.charAt(0).toUpperCase() + text.slice(1) : text} />
    </p>
  );
}

// Wide screens set the labels in the margin, beside their text.
const IN_MARGIN = 'xl:grid xl:grid-cols-[12.5rem_minmax(0,1fr)] xl:gap-x-10';

function PointRow({ raw, openAll, fresh, margin }: { raw: string; openAll: boolean; fresh?: Set<string>; margin: boolean }) {
  const p = useMemo(() => splitPoint(raw), [raw]);
  const isNew = useMemo(() => (fresh?.size ? pointLines(raw).map((l) => fresh.has(sentenceHash(l))) : []), [raw, fresh]);
  // A tap overrides the reader's general choice for this point.
  const [own, setOwn] = useState<boolean | null>(null);
  useEffect(() => setOwn(null), [openAll]);
  const open = own ?? (openAll || isNew.slice(1).some(Boolean));
  const more = p.rest.length > 0;
  return (
    <li className={`relative border-t border-line py-4 ${more ? 'pr-11' : ''} ${margin ? IN_MARGIN : ''}`}>
      {p.label && (
        // The label may hold a glossary button, so the row's own button is the chevron at its end.
        <h3 className={`text-[17px] font-semibold leading-[1.4] lg:text-[18px] ${more ? 'cursor-pointer' : ''}`} onClick={more ? () => setOwn(!open) : undefined}>
          <RichText text={p.label} />
        </h3>
      )}
      <div className={`max-w-[42rem] ${margin ? 'xl:col-start-2' : ''} ${p.label ? 'mt-1 xl:mt-0' : ''}`}>
        <p className="text-[17px] leading-[1.5] [text-wrap:pretty] lg:text-[18px]">
          <Marked on={!!isNew[0]}>
            <RichText text={p.first.text} />
          </Marked>
        </p>
        {p.first.cite && <Cite text={p.first.cite} />}
        {more && open && (
          <p className="mt-2.5 text-[17px] leading-[1.5] text-ink/80 [text-wrap:pretty] lg:text-[18px]">
            {p.rest.map((s, i) => (
              <span key={i}>
                <Marked on={!!isNew[i + 1]}>
                  <RichText text={s} />
                </Marked>{' '}
              </span>
            ))}
          </p>
        )}
      </div>
      {more && (
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${open ? 'Hide' : 'Show'} the detail`}
          onClick={() => setOwn(!open)}
          className="absolute -right-2.5 top-1.5 flex h-11 w-11 items-center justify-center text-phase"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={1.75} aria-hidden />
        </button>
      )}
    </li>
  );
}

/** Points as a label and one short line each, with the rest behind a tap. */
export function Points({ points, fresh, className = '' }: { points: string[]; fresh?: Set<string>; className?: string }) {
  const [all, setAll] = useDetail();
  const deep = useMemo(() => points.filter((p) => splitPoint(p).rest.length).length, [points]);
  const margin = useMemo(() => points.some((p) => splitPoint(p).label), [points]);
  if (!points.length) return null;
  return (
    <div className={className}>
      <ul className="border-b border-line">
        {points.map((t, i) => (
          <PointRow key={`${i}-${t.slice(0, 24)}`} raw={t} openAll={all} fresh={fresh} margin={margin} />
        ))}
      </ul>
      {deep > 1 && (
        <button type="button" aria-pressed={all} onClick={() => setAll(!all)} className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-phase">
          {all ? 'Show short lines only' : 'Always show the full text'}
        </button>
      )}
    </div>
  );
}

/** The one thing to take away. */
export function Remember({ text, fresh }: { text: string; fresh?: Set<string> }) {
  return (
    <div className={`border-y border-ink py-4 lg:py-5 ${IN_MARGIN}`}>
      <p className="text-[17px] font-semibold leading-[1.4] text-phase lg:text-[18px]">Remember</p>
      <p className="mt-1 max-w-[42rem] font-display text-[19px] leading-[1.45] [text-wrap:pretty] lg:text-[21px] xl:mt-0">
        <Marked on={!!fresh?.has(sentenceHash(text))}>
          <RichText text={text} />
        </Marked>
      </p>
    </div>
  );
}
