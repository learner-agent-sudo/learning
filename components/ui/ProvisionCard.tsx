import { ChevronDown, ExternalLink } from 'lucide-react';
import type { Provision, ProvisionKind, StatuteExtract } from '@/lib/statute';
import { ARROW, BODY, CARD, SUMMARY, TAG, TITLE } from '../cardStyles';
import { StatuteText } from './StatuteText';

export const KIND: Record<ProvisionKind, { label: string; title: string }> = {
  statute: { label: 'Statute', title: 'Primary legislation' },
  subsidiary: { label: 'Sub. leg.', title: 'Subsidiary legislation (rules, regulations)' },
  spm: { label: 'SPM', title: 'HKMA Supervisory Policy Manual module' },
  guideline: { label: 'Guideline', title: 'Regulatory guideline' },
  circular: { label: 'Circular', title: 'Regulator\'s circular, guidance letter or FAQ' },
  code: { label: 'Code', title: 'Industry or statutory code' },
  licence: { label: 'Licence', title: 'Open source or source-available licence: binds whoever uses the code under it' },
  case: { label: 'Case', title: 'Case law' },
  other: { label: 'Other', title: 'Other source' },
};

// First sentence of the counsel note, previewed while the card is closed.
function firstSentence(text: string): string {
  const m = text.match(/^.*?[.!?](?=\s|$)/);
  return m ? m[0] : text;
}

export function ProvisionCard({
  provision: p,
  extract,
  defaultOpen = false,
  id,
}: {
  provision: Provision;
  // Official text of the cited section, when it has been attached.
  extract?: StatuteExtract;
  defaultOpen?: boolean;
  // Anchor for links to this card (and for the reading record).
  id?: string;
}) {
  const kind = KIND[p.kind] ?? KIND.other;
  return (
    <details id={id} className={`${CARD} min-w-0 scroll-mt-28`} open={defaultOpen}>
      <summary className={SUMMARY}>
        <span className={`${TITLE} min-w-0`}>
          {p.title}
          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-normal text-muted">
            <span className={TAG} title={kind.title}>
              {kind.label}
            </span>
            {p.confidence === 'low' && (
              <span
                className="rounded-md bg-amber-100 px-1.5 text-[14px] font-medium leading-[1.55] text-amber-900 dark:bg-amber-400/15 dark:text-amber-200"
                title="Our fact-check could not fully confirm this reference: check the source."
              >
                verify
              </span>
            )}
            <span className="min-w-0 [overflow-wrap:anywhere]">{p.ref}</span>
          </span>
          <span className="mt-1.5 line-clamp-2 text-[16px] font-normal leading-snug group-open:hidden">{firstSentence(p.counselNote)}</span>
        </span>
        <ChevronDown className={ARROW} aria-hidden />
      </summary>
      <div className={`${BODY} break-words`}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-muted">
          <span>{p.instrument}</span>
          {p.url && (
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 py-1 font-semibold text-phase underline underline-offset-2"
            >
              Source <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          )}
        </div>
        {p.confidence === 'low' && (
          <p className="mt-2 text-xs text-amber-900 dark:text-amber-200">
            Our fact-check could not fully confirm this reference: check the source before relying on it.
          </p>
        )}
        <p className="mt-2 text-[17px] leading-[1.5]">{p.summary}</p>
        <div className="tint mt-3 rounded-xl px-3.5 py-3">
          <p className="text-[15px] font-semibold text-phase">Why it matters to you</p>
          <p className="mt-0.5 leading-normal">{p.counselNote}</p>
        </div>
        {extract && <StatuteText extract={extract} />}
      </div>
    </details>
  );
}
