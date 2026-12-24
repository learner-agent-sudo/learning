import { ChevronDown, ChevronRight } from 'lucide-react';
import { ClauseRef } from '@/lib/workflow';
import { getClause, getCuadByCategory } from '@/lib/clauses';
import { ARROW, BODY, CARD, INNER_DISCLOSURE, SUMMARY, TITLE } from './cardStyles';

interface Props {
  clause: ClauseRef;
  defaultOpen?: boolean;
}

export function ClauseCard({ clause, defaultOpen = false }: Props) {
  if (clause.provenance === 'cuad') {
    const examples = getCuadByCategory(clause.category);
    const empty = examples.length === 0;
    return (
      <details id={`clause-${clause.id}`} className={CARD} open={defaultOpen}>
        <summary className={SUMMARY}>
          <span className={TITLE}>{clause.category}</span>
          {empty && (
            <span className="shrink-0 text-[15px] text-muted">
              no data
            </span>
          )}
          <ChevronDown className={ARROW} aria-hidden />
        </summary>
        <div className={BODY}>
          {empty ? (
            <p className="text-[15px] text-muted">
              CUAD excerpt not loaded for this category.
            </p>
          ) : (
            <ul className="space-y-3.5">
              {examples.map((ex) => {
                const hasContext = !!(ex.context_before || ex.context_after);
                return (
                  <li key={ex.id} className="text-sm">
                    <div className="truncate text-xs text-muted sm:whitespace-normal sm:text-[13.5px]">
                      {ex.contract_type ?? 'Contract'} · {ex.contract_title}
                    </div>
                    <blockquote className="mt-1.5 border-l-2 border-phase/40 pl-3 text-[16px] leading-relaxed">
                      {ex.excerpt}
                    </blockquote>
                    {hasContext && (
                      <details className="group/ctx">
                        <summary className={INNER_DISCLOSURE + ' list-none'}>
                          <ChevronRight className="h-3.5 w-3.5 transition group-open/ctx:rotate-90" aria-hidden />
                          <span className="group-open/ctx:hidden">Show in context</span>
                          <span className="hidden group-open/ctx:inline">Hide context</span>
                        </summary>
                        <div className="mt-2 whitespace-pre-wrap rounded-lg bg-paper p-3 text-xs leading-relaxed text-ink/80">
                          {ex.context_before && (
                            <span className="text-muted">…{ex.context_before}</span>
                          )}
                          <mark className="rounded bg-amber-100 px-0.5 text-ink dark:bg-amber-400/25">
                            {ex.excerpt}
                          </mark>
                          {ex.context_after && (
                            <span className="text-muted">{ex.context_after}…</span>
                          )}
                        </div>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </details>
    );
  }

  const gf = getClause(clause.id);
  if (!gf || gf.source !== 'hand-authored') {
    return (
      <article className="rounded-xl bg-amber-50 p-3 text-sm ring-1 ring-amber-300 dark:bg-amber-400/10 dark:ring-amber-400/30">
        Missing gap-fill: <code>{clause.id}</code>
      </article>
    );
  }
  return (
    <details id={`clause-${clause.id}`} className={CARD} open={defaultOpen}>
      <summary className={SUMMARY}>
        <span className={`${TITLE} min-w-0`}>
          {gf.category}
          <span className="mt-1 line-clamp-2 text-[16px] font-normal leading-snug group-open:hidden">
            {gf.description}
          </span>
        </span>
          <ChevronDown className={ARROW} aria-hidden />
      </summary>
      <div className={BODY}>
        <p className="text-[17px] leading-[1.5]">{gf.description}</p>
        <details className="group/sd">
          <summary className={INNER_DISCLOSURE + ' list-none'}>
            <ChevronRight className="h-3.5 w-3.5 transition group-open/sd:rotate-90" aria-hidden />
            <span className="group-open/sd:hidden">Sample drafting</span>
            <span className="hidden group-open/sd:inline">Hide sample</span>
          </summary>
          <blockquote className="mt-2 border-l-2 border-phase/40 pl-3 text-[16px] leading-relaxed">
            {gf.example_text}
          </blockquote>
        </details>
      </div>
    </details>
  );
}
