'use client';

import { useState } from 'react';
import { ArrowRight, ChevronsDownUp, ChevronsUpDown, FileText } from 'lucide-react';
import type { Stage } from '@/lib/workflow';
import { mnaIdBase, mnaOutline } from '@/lib/mnaOutline';
import { ClauseCard } from '../ClauseCard';
import { SectionTitle } from '../ui/Bullets';
import { GlossaryGrid } from '../ui/GlossaryGrid';
import { PageContents } from '../ui/PageContents';
import { AbbrKey } from '../ui/AbbrKey';
import type { TabContext } from '../volume/types';

function Provenance({ real }: { real: boolean }) {
  return <span aria-hidden className={'inline-block h-2.5 w-2.5 shrink-0 rounded-full ' + (real ? 'bg-blue-500' : 'bg-amber-500')} />;
}

/** The clauses worth knowing, each a link to its card. */
export function MnaAfter({ stage, first, last }: { stage: Stage; first: boolean; last: boolean }) {
  return (
    <>
      {first && <AbbrKey stage={stage} />}
      {last && stage.clauses.length > 0 && (
        <section id={`${mnaIdBase(stage.id)}-know`}>
          <SectionTitle>Clauses to know</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {stage.clauses.map((c) => (
              <li key={c.id}>
                {/* A hash link stays on this page; Back returns to this step. */}
                <a href={`#${stage.id}/clauses/clause-${c.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-off px-3.5 text-[15px] font-medium hover:border-ink">
                  <Provenance real={c.provenance === 'cuad'} />
                  {c.category}
                  <ArrowRight className="h-4 w-4 text-muted" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Provenance real /> from real contracts (CUAD)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Provenance real={false} /> hand-authored APA drafting
            </span>
          </p>
        </section>
      )}
    </>
  );
}

export function MnaTabs({ stage, ctx }: { stage: Stage; ctx: TabContext }) {
  // Bumping the version remounts the cards with every card open or closed.
  const [expand, setExpand] = useState({ open: false, version: 0 });
  const cuad = stage.clauses.filter((c) => c.provenance === 'cuad');
  const gapFills = stage.clauses.filter((c) => c.provenance === 'hand-authored');
  const idBase = mnaIdBase(stage.id);
  const { tab } = ctx;

  const clauseCards = (list: typeof stage.clauses) => (
    <div className="grid gap-3">
      {list.map((c) => (
        <ClauseCard key={`${c.id}|${expand.version}`} clause={c} defaultOpen={expand.open} />
      ))}
    </div>
  );

  return (
    <>
      {tab === 'documents' && (
        <ul className="border-t border-ink">
          {stage.documents.map((d) => (
            <li key={d.name} className="flex gap-3.5 border-b border-line py-4">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
              <div className="min-w-0">
                <p className="text-[17px] font-semibold leading-snug lg:text-[18px]">{d.name}</p>
                {d.description && <p className="mt-1 max-w-[42rem] text-[16px] leading-normal text-muted">{d.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {tab === 'clauses' && (
        <>
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => setExpand((e) => ({ open: !e.open, version: e.version + 1 }))}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-off px-3.5 text-[15px] font-semibold"
            >
              {expand.open ? <ChevronsDownUp className="h-4 w-4" aria-hidden /> : <ChevronsUpDown className="h-4 w-4" aria-hidden />}
              {expand.open ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
          {cuad.length > 0 && (
            <section id={`${idBase}-cuad`}>
              <SectionTitle aside={<span className="text-muted">{cuad.length}</span>}>From real contracts (CUAD)</SectionTitle>
              {clauseCards(cuad)}
            </section>
          )}
          {gapFills.length > 0 && (
            <section id={`${idBase}-apa`} className={cuad.length > 0 ? 'mt-10' : ''}>
              <SectionTitle aside={<span className="text-muted">{gapFills.length}</span>}>APA-specific drafting (hand-authored)</SectionTitle>
              {clauseCards(gapFills)}
            </section>
          )}
        </>
      )}

      {tab === 'glossary' && <GlossaryGrid terms={stage.glossary} />}
      <PageContents sections={mnaOutline(stage).find((t) => t.id === tab)?.sections ?? []} />
    </>
  );
}
