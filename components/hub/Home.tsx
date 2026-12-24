'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { loadSaved, loadSteps, nextStep, statusOf, tally, type StepRecord, type StepRef } from '@/lib/steps';
import { loadLast } from '@/lib/useStudyState';
import { toneVars, type Tone } from '@/lib/theme';

export interface HomeStage {
  id: string;
  index: number;
  title: string;
  steps: StepRef[];
  // Sections on another tab that are marked one by one.
  extra?: StepRef[];
}

export interface HomeVolume {
  module: string;
  title: string;
  // Short name for "Software IP, stage 7".
  name: string;
  href: string;
  tone: Tone;
  stages: HomeStage[];
}

interface Found {
  volume: HomeVolume;
  stage: HomeStage;
  step: StepRef;
}

interface State {
  records: Record<string, StepRecord>;
  saved: Record<string, string[]>;
  last: { module: string; stage: string } | null;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const FIRST_TAB = 'essentials';
const SHOWN = 5;

const linkTo = ({ volume, stage, step }: Found) => `${volume.href}#${stage.id}/${step.tab ?? FIRST_TAB}/${step.id}`;
const isOpening = (stage: HomeStage, step: StepRef) => stage.steps[0]?.id === step.id;
const titleOf = ({ stage, step }: Found) => (isOpening(stage, step) ? stage.title : step.title);

/** Where the library stands for this reader: what to carry on with, what changed, what they saved, and every volume. */
export function Home({ volumes }: { volumes: HomeVolume[] }) {
  const [state, setState] = useState<State | null>(null);

  useIsoLayoutEffect(() => {
    const read = () => {
      let last: State['last'] = null;
      let at = -1;
      for (const v of volumes) {
        const l = loadLast(v.module);
        if (l && l.at > at && v.stages.some((s) => s.id === l.stage)) {
          last = { module: v.module, stage: l.stage };
          at = l.at;
        }
      }
      setState({
        records: Object.fromEntries(volumes.map((v) => [v.module, loadSteps(v.module)])),
        saved: Object.fromEntries(volumes.map((v) => [v.module, loadSaved(v.module)])),
        last,
      });
    };
    read();
    // Coming back with the browser's Back button can restore an old copy of the page.
    const onShow = (e: PageTransitionEvent) => e.persisted && read();
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [volumes]);

  const rec = (v: HomeVolume) => state?.records[v.module] ?? {};
  const everything = (test: (v: HomeVolume, s: StepRef) => boolean): Found[] =>
    volumes.flatMap((volume) =>
      volume.stages.flatMap((stage) =>
        [...stage.steps, ...(stage.extra ?? [])].filter((step) => test(volume, step)).map((step) => ({ volume, stage, step }))
      )
    );

  // Carry on in the volume last open: the stage last open, or the first one after it with something left.
  const lastVolume = volumes.find((v) => v.module === state?.last?.module);
  let cont: Found | null = null;
  if (lastVolume) {
    const from = lastVolume.stages.findIndex((s) => s.id === state?.last?.stage);
    const order = [...lastVolume.stages.slice(from), ...lastVolume.stages.slice(0, from)];
    for (const stage of order) {
      const step = stage.steps.find((s) => statusOf(rec(lastVolume), s) === 'todo');
      if (step) {
        cont = { volume: lastVolume, stage, step };
        break;
      }
    }
  }
  const changed = everything((v, s) => statusOf(rec(v), s) === 'changed');
  const revisit = everything((v, s) => !!state?.saved[v.module]?.includes(s.id));

  const counted = volumes.map((v) => {
    const steps = v.stages.flatMap((s) => s.steps);
    return { v, ...tally(rec(v), steps), next: nextStep(rec(v), steps) };
  });
  const groups = [
    { title: 'Under way', items: counted.filter((c) => c.read > 0 && c.read < c.total) },
    { title: 'Not started', items: counted.filter((c) => c.read === 0) },
    { title: 'Finished', items: counted.filter((c) => c.read === c.total) },
  ].filter((g) => g.items.length);
  const started = counted.some((c) => c.read > 0);

  return (
    <div data-boot={state ? undefined : '1'} className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-2 lg:gap-x-12">
      <div className="flex flex-col gap-7">
        {cont ? <Continue found={cont} rec={rec(cont.volume)} /> : !started && <Welcome />}

        {started && (
          <section className="flex flex-col gap-2.5">
            <h2 className="text-[18px] font-bold">Changed since you read it</h2>
            {changed.length === 0 ? (
              <p className="text-muted">You are up to date. Everything you have read is still current.</p>
            ) : (
              <List items={changed} marked />
            )}
          </section>
        )}

        {revisit.length > 0 && (
          <section className="flex flex-col gap-2.5">
            <h2 className="text-[18px] font-bold">To revisit</h2>
            <List items={revisit} />
          </section>
        )}
      </div>

      <div className="flex flex-col gap-7">
        {groups.map((g) => (
          <section key={g.title} className="flex flex-col gap-2.5">
            <h2 className="text-[18px] font-bold">{started ? g.title : 'The volumes'}</h2>
            <ul className="divide-y divide-line rounded-2xl bg-panel px-4 py-0.5">
              {g.items.map((c) => (
                <li key={c.v.module}>
                  <Link href={c.v.href} style={toneVars('--phase', c.v.tone)} className="group flex flex-col gap-2.5 pb-[17px] pt-[15px]">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[17px] font-semibold leading-snug group-hover:underline">{c.v.title}</span>
                      <span className="shrink-0 whitespace-nowrap text-[15px] text-muted">{c.read ? `${c.read} of ${c.total}` : `${c.total} steps`}</span>
                    </span>
                    <MiniLine stages={c.v.stages} rec={rec(c.v)} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function Welcome() {
  return (
    <section className="rounded-[20px] bg-panel px-5 py-5">
      <h1 className="text-[26px] font-bold leading-[1.15] tracking-[-0.02em] [text-wrap:balance]">Pick a volume and read one step at a time</h1>
      <p className="mt-2 text-[17px] leading-normal [text-wrap:pretty]">
        Each step is one screen with a few short points. Tap &ldquo;Got it&rdquo; and the portal remembers where you are, and tells you if something you have read changes.
      </p>
    </section>
  );
}

function Continue({ found, rec }: { found: Found; rec: StepRecord }) {
  const { volume, stage, step } = found;
  const { read, total } = tally(rec, stage.steps);
  return (
    <section style={toneVars('--phase', volume.tone)} className="flex flex-col gap-4 rounded-[20px] bg-phase px-5 pb-5 pt-[22px] text-onaccent">
      <div className="flex flex-col gap-1.5">
        <p className="text-[15px] font-medium">
          {volume.name}, stage {stage.index} of {volume.stages.length}
        </p>
        <h1 className="text-[29px] font-bold leading-[1.14] tracking-[-0.02em] [text-wrap:balance]">{stage.title}</h1>
      </div>
      <div role="img" aria-label={`${read} of ${total} steps read`} className="flex gap-1">
        {stage.steps.map((s) => (
          <span key={s.id} className={`h-2 flex-1 rounded bg-onaccent ${statusOf(rec, s) === 'todo' ? 'opacity-35' : ''}`} />
        ))}
      </div>
      <div>
        <p className="text-[15px]">
          {read} of {total} steps read
        </p>
        <p className="text-[17px] font-semibold leading-snug">Next: {step.title}</p>
      </div>
      <Link href={linkTo(found)} className="flex min-h-[52px] items-center justify-center rounded-xl bg-onaccent text-[17px] font-bold text-phase focus-visible:outline-onaccent">
        {read ? 'Continue' : 'Start this stage'}
      </Link>
    </section>
  );
}

function List({ items, marked }: { items: Found[]; marked?: boolean }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, SHOWN);
  return (
    <ul className="divide-y divide-line rounded-2xl bg-panel px-4">
      {shown.map((f) => (
        <li key={f.step.id}>
          <Link href={linkTo(f)} className="group flex min-h-[68px] items-center gap-3 py-3">
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold leading-snug group-hover:underline">
                {marked ? <span className="changed rounded px-1">{titleOf(f)}</span> : titleOf(f)}
              </span>
              <span className="mt-1 block text-[15px] leading-snug text-muted">
                {f.volume.name}, stage {f.stage.index}
                {f.step.tab === 'hongkong' && ', Hong Kong'}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0" aria-hidden />
          </Link>
        </li>
      ))}
      {items.length > SHOWN && (
        <li>
          <button type="button" onClick={() => setAll(!all)} className="min-h-12 w-full text-left text-[15px] font-semibold text-muted">
            {all ? 'Show fewer' : `Show all ${items.length}`}
          </button>
        </li>
      )}
    </ul>
  );
}

/** A volume's line in one row: a dot per stage. */
function MiniLine({ stages, rec }: { stages: HomeStage[]; rec: StepRecord }) {
  const shares = stages.map((s) => {
    const { read, total } = tally(rec, s.steps);
    return read / total;
  });
  const done = shares.filter((x) => x >= 1).length;
  return (
    <span role="img" aria-label={`${done} of ${stages.length} stages read`} className="relative flex h-3 items-center justify-between">
      <span className="absolute inset-x-1 top-[4.5px] h-[3px] bg-off" />
      {shares.map((x, i) => (
        <span key={stages[i].id} className="contents">
          {i > 0 && shares[i - 1] >= 1 && (
            <span
              className="absolute top-[4.5px] h-[3px] bg-phase"
              style={{ left: `calc(6px + (100% - 12px) * ${(i - 1) / (stages.length - 1)})`, width: `calc((100% - 12px) / ${stages.length - 1})` }}
            />
          )}
          <span
            className={`relative h-3 w-3 rounded-full border-[2.5px] ${x > 0 ? 'border-phase' : 'border-off'}`}
            style={{
              background: x >= 1 ? 'rgb(var(--phase))' : x > 0 ? `linear-gradient(90deg, rgb(var(--phase)) 50%, rgb(var(--panel)) 0)` : 'rgb(var(--panel))',
            }}
          />
        </span>
      ))}
    </span>
  );
}
