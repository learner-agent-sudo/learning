'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { figureSrc, figureSrcSet } from '@/lib/figures';
import { nextStep, tally, useSteps, type Step } from '@/lib/steps';
import { toneVars, type Tone } from '@/lib/theme';
import { useChecklists, useVisited } from '@/lib/useStudyState';
import { useVolumeNav } from '@/lib/useVolumeNav';
import { ThemeToggle } from '../ThemeToggle';
import { Line, stopId } from './Line';
import { StageDone } from './StageDone';
import { Segments } from './StatusTag';
import { PRIMARY, StepView } from './StepView';
import { StepsProvider } from './StepsContext';
import type { Group, StepSlot, TabContext, VolumeStage } from './types';

interface Props {
  // Storage prefix, e.g. "hk-banking".
  module: string;
  title: string;
  // Short name used in running text, e.g. "Software IP".
  name: string;
  scope: string;
  standfirst: React.ReactNode;
  tone: Tone;
  groups: Group[];
  stages: VolumeStage[];
  tabIds: string[];
  aboutHref: string;
  aboutLabel?: string;
  desk?: { href: string; label: string };
  controls?: React.ReactNode;
  art?: { src: string; width: number; height: number };
  footer: React.ReactNode;
  // Every tab but the first.
  renderTab: (stageId: string, ctx: TabContext) => React.ReactNode;
  before?: StepSlot;
  after?: StepSlot;
  onMark?: (stageId: string, stepId: string) => void;
}

const DONE = 'done';
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const ICON_BUTTON = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full';

/** A volume: the line of its stages, and inside a stage one step per screen with the reference tabs beside it. */
export function Volume(props: Props) {
  const { module, title, name, tone, groups, stages, tabIds, renderTab } = props;
  const ids = useMemo(() => stages.map((s) => s.id), [stages]);
  const sizes = useMemo(() => Object.fromEntries(stages.map((s) => [s.id, s.checklist.length])), [stages]);
  const { place, ready, section, go, close } = useVolumeNav(module, ids, tabIds);
  const api = useSteps(module);
  const [ticks, toggle] = useChecklists(`${module}:checklist`, sizes);
  const inStage = ready && place.view === 'stage';
  const visited = useVisited(module, inStage ? place.stage : null);

  const all = useMemo(() => stages.flatMap((s) => s.steps), [stages]);
  const totals = tally(api.rec, all);
  const stage = stages.find((s) => s.id === place.stage) ?? stages[0];
  const next = stages[stages.indexOf(stage) + 1] ?? null;
  // A stage without the tool a tab needs shows its steps instead.
  const tab = stage.tabs.some((t) => t.id === place.tab) ? place.tab : tabIds[0];
  const reading = tab === tabIds[0];
  const at = Math.max(0, stage.steps.findIndex((s) => s.id === place.step));
  const done = reading && place.step === DONE;

  // "#stage" alone means wherever the reader is up to; settle it once.
  useIsoLayoutEffect(() => {
    if (inStage && api.ready && reading && !place.step) go(stage.id, tabIds[0], (nextStep(api.rec, stage.steps) ?? stage.steps[0]).id);
  }, [inStage, api.ready, api.rec, reading, place.step, stage, tabIds, go]);

  // Each screen starts at its top, with focus on its title; the line comes back at the stage just left.
  const seen = useRef('');
  useIsoLayoutEffect(() => {
    if (!ready || (inStage && reading && !place.step)) return;
    const key = place.view === 'line' ? 'line' : `${stage.id}/${tab}/${place.step ?? ''}`;
    const was = seen.current;
    seen.current = key;
    if (!was || was === key) return;
    if (place.view === 'line') {
      document.getElementById(stopId(stage.id))?.scrollIntoView({ block: 'center' });
      return;
    }
    if (section) return;
    window.scrollTo(0, 0);
    document.getElementById('stage-title')?.focus({ preventScroll: true });
  }, [ready, inStage, reading, place.view, place.step, stage.id, tab, section]);

  const upNext = nextStep(api.rec, all);
  const upStage = stages.find((s) => s.steps.some((x) => x.id === upNext?.id)) ?? stages[0];
  const openTab = (s: string, t: string) => go(s, t);
  const stepsLabel = `Step ${at + 1} of ${stage.steps.length}`;
  const live = stage.tabs.map((t) => {
    if (t.id === 'checklist') return { ...t, count: `${(ticks[stage.id] ?? []).filter(Boolean).length}/${stage.checklist.length}` };
    const own = stage.extra?.filter((s) => s.tab === t.id) ?? [];
    return own.length ? { ...t, count: `${tally(api.rec, own).read}/${own.length}` } : t;
  });

  return (
    <div style={{ ...toneVars('--module', tone), ...toneVars('--phase', tone) }} data-boot={ready && api.ready ? undefined : '1'}>
      <StepsProvider value={api}>
        {place.view === 'line' || !ready ? (
          <LineScreen
            {...props}
            totals={totals}
            cta={
              upNext && {
                step: upNext as Step,
                stage: upStage,
                label: totals.read === 0 ? 'Start' : totals.read === totals.total ? 'See what changed' : 'Carry on',
                onClick: () => go(upStage.id, tabIds[0], upNext.id),
              }
            }
          >
            <Line stages={stages} groups={groups} api={api} visited={visited} current={upStage.id} onStep={(s, x) => go(s, tabIds[0], x)} onTab={openTab} />
          </LineScreen>
        ) : (
          <div className="lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] xl:grid-cols-[23rem_minmax(0,1fr)]">
            <Rail title={title} module={module} totals={totals} here={`${stage.id}/${place.step}`} onLine={close}>
              <Line
                compact
                stages={stages}
                groups={groups}
                api={api}
                visited={visited}
                current={stage.id}
                currentStep={reading ? place.step : null}
                onStep={(s, x) => go(s, tabIds[0], x)}
                onTab={openTab}
              />
            </Rail>

            <div className="min-w-0">
              <div className="sticky top-0 z-20 flex h-[60px] items-center gap-1 border-b border-line/0 bg-paper/95 pl-2 pr-5 backdrop-blur lg:hidden">
                <button type="button" onClick={close} aria-label={`Close, and go to all stages of ${title}`} className={ICON_BUTTON}>
                  <X className="h-6 w-6" aria-hidden />
                </button>
                {reading && !done ? (
                  <>
                    <Segments rec={api.rec} steps={stage.steps} at={stage.steps[at].id} label={stepsLabel} className="flex-1" />
                    <span className="shrink-0 pl-2.5 text-[15px] font-semibold tabular-nums">
                      {at + 1} of {stage.steps.length}
                    </span>
                  </>
                ) : (
                  <span className="min-w-0 truncate text-[16px] font-semibold">
                    {stage.index}. {stage.title}
                  </span>
                )}
              </div>

              <main className="mx-auto max-w-[47.5rem] px-5 pb-36 lg:px-8 lg:pb-16 lg:pt-9">
                <TabRow tabs={live} active={tab} onPick={(t) => go(stage.id, t)} />
                {reading && !done && (
                  <div className="mb-7 hidden items-center gap-3.5 lg:flex">
                    <Segments rec={api.rec} steps={stage.steps} at={stage.steps[at].id} label={stepsLabel} className="flex-1" />
                    <span className="font-semibold tabular-nums">{stepsLabel}</span>
                  </div>
                )}
                {done ? (
                  <StageDone
                    key={stage.id}
                    volume={name}
                    stage={stage}
                    next={next}
                    api={api}
                    totals={totals}
                    ticks={ticks[stage.id] ?? []}
                    onToggle={(i) => toggle(stage.id, i)}
                    onChecklist={() => go(stage.id, 'checklist')}
                    onStep={(x) => go(stage.id, tabIds[0], x)}
                    onLine={close}
                    onStage={(id) => go(id)}
                  />
                ) : reading ? (
                  <StepView
                    key={stage.steps[at].id}
                    stage={stage}
                    at={at}
                    api={api}
                    onMark={(x) => props.onMark?.(stage.id, x)}
                    onStep={(x) => go(stage.id, tabIds[0], x)}
                    onDone={() => go(stage.id, tabIds[0], DONE)}
                    before={props.before}
                    after={props.after}
                  />
                ) : (
                  <div key={`${stage.id}/${tab}`}>
                    <p className="hidden text-[15px] font-medium text-muted lg:block">
                      Stage {stage.index}. {stage.title}
                    </p>
                    <h1 id="stage-title" tabIndex={-1} className="mb-5 text-[28px] font-bold leading-[1.15] tracking-[-0.02em] focus:outline-none lg:mt-2 lg:text-[36px]">
                      {stage.tabs.find((t) => t.id === tab)?.label}
                    </h1>
                    {renderTab(stage.id, {
                      tab,
                      ticks: ticks[stage.id] ?? [],
                      onToggle: (i) => toggle(stage.id, i),
                      onJump: (t, x) => go(stage.id, t, x),
                    })}
                  </div>
                )}
              </main>
            </div>
          </div>
        )}
      </StepsProvider>
    </div>
  );
}

/** The stage's steps and its reference tabs: plain words in one row that scrolls sideways. */
function TabRow({ tabs, active, onPick }: { tabs: VolumeStage['tabs']; active: string; onPick: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box.current && el) box.current.scrollLeft = el.offsetLeft - 20;
  }, [active]);
  return (
    <nav aria-label="Parts of this stage" className="-mx-5 mb-4 lg:mx-0 lg:mb-7">
      <div ref={box} className="no-scrollbar relative flex gap-5 overflow-x-auto px-5 lg:flex-wrap lg:gap-x-6 lg:px-0">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => !on && onPick(t.id)}
              className={
                'inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-[3px] text-[16px] transition-colors focus-visible:outline-offset-[-2px] ' +
                (on ? 'border-phase font-bold' : 'border-transparent font-medium text-muted hover:text-ink')
              }
            >
              {t.label}
              {t.count !== undefined && <span className="text-[14px] font-normal tabular-nums text-muted">{t.count}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Bar({ read, total }: { read: number; total: number }) {
  return (
    <div className="h-2 overflow-hidden rounded bg-off" aria-hidden>
      <div className="h-2 bg-phase transition-[width] duration-500" style={{ width: `${(read / total) * 100}%` }} />
    </div>
  );
}

/** Wide screens: the line stays beside the stage. */
function Rail({ title, totals, here, onLine, children }: {
  title: string;
  module: string;
  totals: { read: number; total: number };
  here: string;
  onLine: () => void;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  // Keep the open step in view inside the rail.
  useEffect(() => {
    const nav = box.current;
    const el = nav?.querySelector<HTMLElement>('[data-here="true"], [aria-current="step"]');
    if (!nav || !el) return;
    const b = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < b.top + 60 || r.bottom > b.bottom - 60) nav.scrollTop += r.top - b.top - b.height / 3;
  }, [here]);
  return (
    <nav ref={box} aria-label="Stages" className="sticky top-0 hidden h-screen flex-col gap-5 overflow-y-auto bg-panel px-6 pb-8 pt-7 [scrollbar-width:thin] lg:flex">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="text-[18px] font-bold">
          Learning
        </Link>
        <ThemeToggle />
      </div>
      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={onLine} className="text-left text-[20px] font-bold leading-tight hover:underline">
          {title}
        </button>
        <Bar {...totals} />
        <p className="text-[15px] font-semibold">
          {totals.read} of {totals.total} steps read
        </p>
      </div>
      {children}
    </nav>
  );
}

function LineScreen({
  title, scope, standfirst, aboutHref, aboutLabel = 'Sources and method', desk, controls, art, footer, totals, cta, children,
}: Props & {
  totals: { read: number; changed: number; total: number };
  cta?: { step: Step; stage: VolumeStage; label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  const links = (
    <div className="flex flex-wrap gap-x-6">
      {desk && (
        <Link href={desk.href} className="inline-flex min-h-11 items-center font-semibold text-phase hover:underline">
          {desk.label}
        </Link>
      )}
      <Link href={aboutHref} className="inline-flex min-h-11 items-center font-semibold text-phase hover:underline">
        {aboutLabel}
      </Link>
    </div>
  );
  return (
    <div className="mx-auto max-w-[76rem] px-5 pb-12 lg:px-10">
      <div className="-ml-2 flex items-center justify-between py-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 px-2 font-semibold">
          <ArrowLeft className="h-5 w-5" aria-hidden /> Home
        </Link>
        <ThemeToggle />
      </div>
      <main className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:pt-6">
        <header className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start">
          <h1 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] [text-wrap:balance] sm:text-[34px] lg:text-[44px] lg:leading-[1.06]">{title}</h1>
          <div className="hidden flex-col gap-3 lg:flex">
            <p className="text-muted">{scope}</p>
            <div className="text-[18px] leading-[1.45] [&_em]:not-italic">{standfirst}</div>
          </div>
          <div className="flex flex-col gap-2.5">
            <Bar {...totals} />
            <p className="flex justify-between gap-3">
              <span className="font-semibold">
                {totals.read} of {totals.total} steps read
              </span>
              {totals.changed > 0 && <span className="text-muted">{totals.changed} changed</span>}
            </p>
          </div>
          {cta && (
            <button type="button" onClick={cta.onClick} className={`${PRIMARY} !h-auto w-full flex-col !items-start gap-0 px-5 py-3 text-left`}>
              <span>{cta.label}</span>
              <span className="text-[15px] font-medium leading-snug">
                {cta.stage.index}. {cta.step.id.endsWith('-key') || cta.step.id.endsWith('-plain') ? cta.stage.title : cta.step.title}
              </span>
            </button>
          )}
          {controls}
          <div className="hidden lg:block">{links}</div>
          {art && (
            <img
              src={figureSrc(art.src, 800)}
              srcSet={figureSrcSet(art.src)}
              sizes="(min-width: 1024px) 500px, 1px"
              width={art.width}
              height={art.height}
              alt=""
              loading="lazy"
              decoding="async"
              className="hidden h-auto w-full rounded-2xl lg:block"
            />
          )}
        </header>
        <section aria-label="Stages">{children}</section>
        <div className="text-[15px] lg:col-start-2">
          <div className="lg:hidden">
            <div className="mb-2 leading-normal [&_em]:not-italic">{standfirst}</div>
            {links}
          </div>
          <footer className="mt-4 border-t border-line pt-4 text-[14px] leading-normal text-muted">{footer} Your progress is kept in this browser only.</footer>
        </div>
      </main>
    </div>
  );
}
