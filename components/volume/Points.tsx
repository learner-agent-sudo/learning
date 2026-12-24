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

function PointRow({ raw, openAll, fresh }: { raw: string; openAll: boolean; fresh?: Set<string> }) {
  const p = useMemo(() => splitPoint(raw), [raw]);
  const isNew = useMemo(() => (fresh?.size ? pointLines(raw).map((l) => fresh.has(sentenceHash(l))) : []), [raw, fresh]);
  // A tap overrides the reader's general choice for this point.
  const [own, setOwn] = useState<boolean | null>(null);
  useEffect(() => setOwn(null), [openAll]);
  const open = own ?? (openAll || isNew.slice(1).some(Boolean));
  const more = p.rest.length > 0;
  const chevron = <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={2} aria-hidden />;

  return (
    <li className="border-t border-line py-3.5">
      {p.label && (
        // The label may hold a glossary button, so the row's own button is the chevron beside it.
        <div className="flex items-center justify-between gap-3" onClick={more ? () => setOwn(!open) : undefined}>
          <h3 className={`text-[18px] font-bold leading-snug ${more ? 'cursor-pointer' : ''}`}>
            <RichText text={p.label} />
          </h3>
          {more && (
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${open ? 'Hide' : 'Show'} the detail`}
              onClick={(e) => {
                e.stopPropagation();
                setOwn(!open);
              }}
              className="-my-2 -mr-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              {chevron}
            </button>
          )}
        </div>
      )}
      <p className={`text-[17px] leading-[1.45] [text-wrap:pretty] ${p.label ? 'mt-0.5' : ''}`}>
        <Marked on={!!isNew[0]}>
          <RichText text={p.first.text} />
        </Marked>
      </p>
      {p.first.cite && <Cite text={p.first.cite} />}
      {more && open && (
        <p className="mt-2 text-[17px] leading-[1.5] text-ink/80 [text-wrap:pretty]">
          {p.rest.map((s, i) => (
            <span key={i}>
              <Marked on={!!isNew[i + 1]}>
                <RichText text={s} />
              </Marked>{' '}
            </span>
          ))}
        </p>
      )}
      {more && !p.label && (
        <button type="button" aria-expanded={open} onClick={() => setOwn(!open)} className="-mb-2 mt-0.5 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-phase">
          {open ? 'Less' : 'More'} {chevron}
        </button>
      )}
    </li>
  );
}

/** Points as a label and one short line each, with the rest behind a tap. */
export function Points({ points, fresh, className = '' }: { points: string[]; fresh?: Set<string>; className?: string }) {
  const [all, setAll] = useDetail();
  const deep = useMemo(() => points.filter((p) => splitPoint(p).rest.length).length, [points]);
  if (!points.length) return null;
  return (
    <div className={className}>
      <ul className="border-b border-line">
        {points.map((t, i) => (
          <PointRow key={`${i}-${t.slice(0, 24)}`} raw={t} openAll={all} fresh={fresh} />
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
    <div className="tint rounded-2xl px-4 py-3.5">
      <p className="text-[15px] font-semibold text-phase">Remember</p>
      <p className="mt-0.5 text-[17px] font-semibold leading-[1.4] [text-wrap:pretty]">
        <Marked on={!!fresh?.has(sentenceHash(text))}>
          <RichText text={text} />
        </Marked>
      </p>
    </div>
  );
}
