'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { nextStep, statusOf, tally, type StepsApi } from '@/lib/steps';
import type { Group, VolumeStage } from './types';

interface Props {
  stages: VolumeStage[];
  groups: Group[];
  api: StepsApi;
  visited: Set<string>;
  // Stage open now (rail) or up next (line).
  current: string;
  currentStep?: string | null;
  // The rail beside a stage: smaller stops, no blurbs.
  compact?: boolean;
  onStep: (stage: string, step: string) => void;
  onTab: (stage: string, tab: string) => void;
}

type Row = { kind: 'stage'; stage: VolumeStage } | { kind: 'fold'; stages: VolumeStage[] };

/** Runs of two or more fully read, unchanged stages become one row. */
function rowsOf(stages: VolumeStage[], quiet: (s: VolumeStage) => boolean): Row[] {
  const rows: Row[] = [];
  let run: VolumeStage[] = [];
  const flush = () => {
    if (run.length > 1) rows.push({ kind: 'fold', stages: run });
    else rows.push(...run.map((stage) => ({ kind: 'stage' as const, stage })));
    run = [];
  };
  for (const s of stages) {
    if (quiet(s)) run.push(s);
    else {
      flush();
      rows.push({ kind: 'stage', stage: s });
    }
  }
  flush();
  return rows;
}

/** A stop: solid once read, part-filled while under way, hollow before. */
function Stop({ share, size, label }: { share: number; size: number; label: string }) {
  const started = share > 0;
  return (
    <span
      role="img"
      aria-label={label}
      className={`relative flex shrink-0 items-center justify-center rounded-full text-onaccent ${started ? 'border-phase' : 'border-off'}`}
      style={{
        width: size,
        height: size,
        borderWidth: size > 24 ? 4 : 3,
        background:
          share >= 1
            ? 'rgb(var(--phase))'
            : started
            ? `conic-gradient(rgb(var(--phase)) ${Math.round(share * 100)}%, rgb(var(--panel)) 0)`
            : 'rgb(var(--panel))',
      }}
    >
      {share >= 1 && <Check style={{ width: size * 0.55, height: size * 0.55 }} strokeWidth={3} aria-hidden />}
    </span>
  );
}

export const stopId = (stage: string) => `stop-${stage}`;

/** The volume drawn as a line, one stop per stage, coloured by what has been read. */
export function Line({ stages, groups, api, visited, current, currentStep, compact, onStep, onTab }: Props) {
  const { rec } = api;
  // Stages the reader has opened or closed by hand; the current one starts open.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [unfolded, setUnfolded] = useState<Record<string, boolean>>({});
  const size = compact ? 20 : 28;

  const counts = new Map(stages.map((s) => [s.id, tally(rec, s.steps)]));
  const quiet = (s: VolumeStage) => {
    const c = counts.get(s.id)!;
    return c.read === c.total && c.changed === 0 && s.id !== current && !unfolded[s.id];
  };
  const rows = rowsOf(stages, quiet);
  const labelOf = (id: string) => groups.find((g) => g.id === id)?.label;
  const last = rows.length - 1;

  return (
    <ol className="flex flex-col">
      {rows.map((row, i) => {
        const first = row.kind === 'stage' ? row.stage : row.stages[0];
        const before = rows[i - 1];
        const prev = before && (before.kind === 'stage' ? before.stage : before.stages[before.stages.length - 1]);
        const label = !prev || prev.group !== first.group ? labelOf(first.group) : undefined;
        const c = row.kind === 'stage' ? counts.get(row.stage.id)! : null;
        const share = c ? c.read / c.total : 1;
        const isOpen = row.kind === 'stage' && (open[row.stage.id] ?? row.stage.id === current);
        const top = label ? (compact ? 36 : 44) : compact ? 8 : 14;
        const listId = `parts-${first.id}`;
        return (
          <li key={first.id} id={row.kind === 'stage' && !compact ? stopId(row.stage.id) : undefined} className={`flex ${compact ? 'gap-3' : 'gap-3.5'}`}>
            <div className="relative shrink-0" style={{ width: size }}>
              <span
                aria-hidden
                className={`absolute left-1/2 -translate-x-1/2 ${compact ? 'w-1' : 'w-[5px]'} ${share >= 1 ? 'bg-phase' : 'bg-off'}`}
                style={{ top: i === 0 ? top + size / 2 : 0, bottom: i === last ? `calc(100% - ${top + size / 2}px)` : 0 }}
              />
              <span className="absolute left-0" style={{ top }}>
                <Stop
                  share={share}
                  size={size}
                  label={!c || share >= 1 ? 'Read' : c.read ? `${c.read} of ${c.total} steps read` : 'Not started'}
                />
              </span>
            </div>
            <div className={`min-w-0 flex-1 ${compact ? 'pb-0.5' : 'pb-2'}`}>
              {label && <p className={`pt-2 font-medium text-muted ${compact ? 'text-[14px] leading-5' : 'text-[15px] leading-6'}`}>{label}</p>}
              {row.kind === 'fold' ? (
                <button
                  type="button"
                  aria-expanded={false}
                  onClick={() => setUnfolded((u) => ({ ...u, ...Object.fromEntries(row.stages.map((s) => [s.id, true])) }))}
                  className={`flex w-full flex-col justify-center text-left ${compact ? 'min-h-9 py-1' : 'min-h-14 py-1.5'}`}
                >
                  <span className={compact ? 'text-[15px] font-medium leading-5' : 'text-[17px] font-medium leading-snug'}>
                    Stages {first.index} to {row.stages[row.stages.length - 1].index}
                  </span>
                  <span className={compact ? 'text-[14px] text-muted' : 'text-[15px] text-muted'}>All read. Show them</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? listId : undefined}
                    aria-current={compact && row.stage.id === current ? 'step' : undefined}
                    onClick={() => setOpen((o) => ({ ...o, [row.stage.id]: !isOpen }))}
                    className={`flex w-full flex-col justify-center text-left ${compact ? 'min-h-9 py-1.5' : 'min-h-14 py-1.5'}`}
                  >
                    <span
                      className={
                        (compact ? 'text-[15px] leading-5 ' : 'text-[17px] leading-[1.3] ') +
                        (row.stage.id === current ? 'font-bold' : c!.read === c!.total ? 'font-medium text-muted' : 'font-semibold')
                      }
                    >
                      {row.stage.index}. {row.stage.title}
                    </span>
                    {(!compact || c!.changed > 0) && (
                      <span className="mt-0.5 text-[15px] text-muted">
                        {c!.changed > 0 ? (
                          <span className="changed rounded px-1.5 font-semibold">
                            {c!.changed} {c!.changed === 1 ? 'step' : 'steps'} changed
                          </span>
                        ) : c!.read === c!.total ? (
                          'Read'
                        ) : c!.read ? (
                          `${c!.read} of ${c!.total} steps read`
                        ) : (
                          `${c!.total} steps${visited.has(row.stage.id) ? ', opened before' : ''}${row.stage.note ? `. ${row.stage.note}` : ''}`
                        )}
                      </span>
                    )}
                  </button>
                  {isOpen && <Parts id={listId} stage={row.stage} api={api} compact={compact} currentStep={currentStep} onStep={onStep} onTab={onTab} />}
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Parts({ id, stage, api, compact, currentStep, onStep, onTab }: {
  id: string;
  stage: VolumeStage;
  api: StepsApi;
  compact?: boolean;
  currentStep?: string | null;
  onStep: Props['onStep'];
  onTab: Props['onTab'];
}) {
  const { rec, mark } = api;
  const count = tally(rec, stage.steps);
  const upNext = nextStep(rec, stage.steps)?.id;
  const here = currentStep ?? (compact ? null : upNext);
  return (
    <div id={id} className={compact ? 'pb-2' : 'flex flex-col gap-3 pb-3 pt-1'}>
      {!compact && stage.blurb && <p className="text-[16px] leading-normal [text-wrap:pretty]">{stage.blurb}</p>}
      <ul className={compact ? '' : 'rounded-2xl bg-panel px-3.5 py-1'}>
        {stage.steps.map((s) => {
          const st = statusOf(rec, s);
          const on = s.id === here;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onStep(stage.id, s.id)}
                aria-current={compact && on ? 'location' : undefined}
                data-here={compact && on ? 'true' : undefined}
                className={`flex w-full items-center gap-3 text-left leading-[1.35] ${compact ? 'min-h-9 py-1 text-[15px]' : 'min-h-12 py-2 text-[16px]'}`}
              >
                <span
                  role="img"
                  aria-label={st === 'todo' ? 'Not read' : st === 'read' ? 'Read' : 'Changed since you read it'}
                  className={
                    `shrink-0 rounded-full ${compact ? 'h-3 w-3 border-2' : 'h-[18px] w-[18px] border-[3px]'} ` +
                    (st !== 'todo' ? 'border-phase bg-phase' : on ? 'border-phase' : 'border-off')
                  }
                />
                <span className={`min-w-0 flex-1 ${on ? 'font-bold' : st === 'read' ? 'text-muted' : ''}`}>
                  {st === 'changed' ? <span className="changed rounded px-1">{s.title}</span> : s.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!compact && (
        <>
          <ul className="flex flex-wrap gap-2" aria-label="Also in this stage">
            {stage.tabs.slice(1).map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onTab(stage.id, t.id)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-line px-3.5 text-[15px] font-semibold"
                >
                  {t.label}
                  {t.count !== undefined && <span className="font-normal text-muted">{t.count}</span>}
                </button>
              </li>
            ))}
          </ul>
          {count.read < count.total && (
            <button
              type="button"
              onClick={() => mark(stage.steps.filter((s) => statusOf(rec, s) !== 'read'))}
              className="min-h-11 self-start text-[15px] font-semibold text-phase"
            >
              I have read this stage already
            </button>
          )}
        </>
      )}
    </div>
  );
}
