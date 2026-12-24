'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import type { Course } from '@/lib/courses';
import { figureSrc, figureSrcSet } from '@/lib/figures';
import { nextStep, tally, useSteps, type Step } from '@/lib/steps';
import { useChecklists, useVisited } from '@/lib/useStudyState';
import { useVolumeNav } from '@/lib/useVolumeNav';
import { MarginSection } from '../ui/MarginSection';
import { FRAME, Masthead, MASTHEAD_TITLE } from '../ui/Masthead';
import { ThemeToggle } from '../ThemeToggle';
import { chapterId, Contents } from './Contents';
import { SideNav } from './SideNav';
import { StageDone } from './StageDone';
import { Segments } from './StatusTag';
import { READER_TITLE, StepView } from './StepView';
import { StepsProvider } from './StepsContext';
import type { Group, StepSlot, TabContext, VolumeStage } from './types';

interface Props {
  course: Course;
  standfirst: React.ReactNode;
  groups: Group[];
  stages: VolumeStage[];
  tabIds: string[];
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

/** A course: its table of contents, and inside a chapter one topic per screen with the reference tabs beside it. */
export function Volume(props: Props) {
  const { course, groups, stages, tabIds, renderTab } = props;
  const { module, title, name } = course;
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
  // A chapter without the tool a tab needs shows its topics instead.
  const tab = stage.tabs.some((t) => t.id === place.tab) ? place.tab : tabIds[0];
  const reading = tab === tabIds[0];
  const at = Math.max(0, stage.steps.findIndex((s) => s.id === place.step));
  const done = reading && place.step === DONE;

  // "#stage" alone means wherever the reader is up to; settle it once.
  useIsoLayoutEffect(() => {
    if (inStage && api.ready && reading && !place.step) go(stage.id, tabIds[0], (nextStep(api.rec, stage.steps) ?? stage.steps[0]).id);
  }, [inStage, api.ready, api.rec, reading, place.step, stage, tabIds, go]);

  // Each screen starts at its top, with focus on its title; the contents come back at the chapter just left.
  const seen = useRef('');
  useIsoLayoutEffect(() => {
    if (!ready || (inStage && reading && !place.step)) return;
    const key = place.view === 'line' ? 'line' : `${stage.id}/${tab}/${place.step ?? ''}`;
    const was = seen.current;
    seen.current = key;
    if (!was || was === key) return;
    if (place.view === 'line') {
      document.getElementById(chapterId(stage.id))?.scrollIntoView({ block: 'center' });
      return;
    }
    if (section) return;
    window.scrollTo(0, 0);
    document.getElementById('stage-title')?.focus({ preventScroll: true });
  }, [ready, inStage, reading, place.view, place.step, stage.id, tab, section]);

  const upNext = nextStep(api.rec, all);
  const upStage = stages.find((s) => s.steps.some((x) => x.id === upNext?.id)) ?? stages[0];
  const openTab = (s: string, t: string) => go(s, t);
  const stepsLabel = `Topic ${at + 1} of ${stage.steps.length}`;
  const live = stage.tabs.map((t) => {
    if (t.id === 'checklist') return { ...t, count: `${(ticks[stage.id] ?? []).filter(Boolean).length}/${stage.checklist.length}` };
    const own = stage.extra?.filter((s) => s.tab === t.id) ?? [];
    return own.length ? { ...t, count: `${tally(api.rec, own).read}/${own.length}` } : t;
  });

  return (
    <div data-boot={ready && api.ready ? undefined : '1'}>
      <StepsProvider value={api}>
        {place.view === 'line' || !ready ? (
          <CoursePage
            {...props}
            totals={totals}
            cta={
              upNext && {
                step: upNext as Step,
                stage: upStage,
                label: totals.read === 0 ? 'Start the course' : totals.read === totals.total ? 'See what was updated' : 'Continue',
                onClick: () => go(upStage.id, tabIds[0], upNext.id),
              }
            }
          >
            <Contents
              stages={stages}
              groups={groups}
              api={api}
              visited={visited}
              current={totals.read ? upStage.id : undefined}
              onStage={(s) => go(s)}
              onStep={(s, x) => go(s, tabIds[0], x)}
              onTab={(s, t) => go(s, t)}
            />
          </CoursePage>
        ) : (
          <>
            <ReaderBar title={title} onCourse={close} />
            <div className="lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
              <SideNav
                title={title}
                stages={stages}
                groups={groups}
                api={api}
                totals={totals}
                current={stage.id}
                topic={reading && !done ? place.step ?? null : null}
                onCourse={close}
                onStage={(s) => go(s)}
                onStep={(s, x) => go(s, tabIds[0], x)}
              />

              <div className="min-w-0">
              <div className="sticky top-0 z-20 bg-paper lg:hidden">
                <div className="flex h-14 items-center gap-1 pl-2 pr-5">
                  <button type="button" onClick={close} aria-label={`Back to all chapters of ${title}`} className="flex h-11 w-11 shrink-0 items-center justify-center">
                    <ArrowLeft className="h-[22px] w-[22px]" strokeWidth={1.75} aria-hidden />
                  </button>
                  <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">
                    {stage.index}. {stage.title}
                  </span>
                  {reading && !done && (
                    <span className="shrink-0 pl-3 text-[15px] tabular-nums text-muted">
                      {at + 1} of {stage.steps.length}
                    </span>
                  )}
                </div>
                {reading && !done ? (
                  <Segments rec={api.rec} steps={stage.steps} at={stage.steps[at].id} label={stepsLabel} />
                ) : (
                  <div className="h-px bg-line" />
                )}
              </div>

              <main className="mx-auto max-w-[62rem] px-5 pb-36 lg:px-12 lg:pb-20 lg:pt-6">
                <TabRow tabs={live} active={tab} onPick={(t) => go(stage.id, t)} />
                {reading && !done && (
                  <div className="mb-9 hidden items-center gap-5 text-[15px] text-muted lg:flex">
                    <span className="tabular-nums">{stepsLabel}</span>
                    <Segments rec={api.rec} steps={stage.steps} at={stage.steps[at].id} label={stepsLabel} className="max-w-[24rem] flex-1" />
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
                    <p className="hidden text-[16px] text-muted lg:block">
                      Chapter {stage.index}: {stage.title}
                    </p>
                    <h1 id="stage-title" tabIndex={-1} className={`mb-6 lg:mt-1.5 ${READER_TITLE}`}>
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
          </>
        )}
      </StepsProvider>
    </div>
  );
}

/** Wide screens: the portal's bar above a chapter. Phones have the chapter's own bar instead. */
function ReaderBar({ title, onCourse }: { title: string; onCourse: () => void }) {
  const link = 'inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline';
  return (
    <header className="masthead hidden h-14 items-center gap-6 px-6 lg:flex">
      <Link href="/" className="font-display text-[19px] font-semibold tracking-[-0.005em]">
        Learning portal
      </Link>
      <nav aria-label="You are in" className="flex min-w-0 flex-1 items-center border-l border-white/25 pl-6 text-[15px] text-white/75">
        <Link href="/" className={link}>
          All courses
        </Link>
        <span aria-hidden className="px-2.5 text-white/45">
          /
        </span>
        <button type="button" onClick={onCourse} className={link}>
          {title}
        </button>
      </nav>
      <ThemeToggle className="-mr-2.5" />
    </header>
  );
}

/** The chapter's topics and its reference tabs, in one row that scrolls sideways. */
function TabRow({ tabs, active, onPick }: { tabs: VolumeStage['tabs']; active: string; onPick: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box.current && el) box.current.scrollLeft = el.offsetLeft - 20;
  }, [active]);
  return (
    <nav aria-label="Parts of this chapter" className="-mx-5 mb-6 lg:mx-0 lg:mb-8">
      <div ref={box} className="no-scrollbar relative flex gap-6 overflow-x-auto border-b border-line px-5 lg:gap-x-7 lg:px-0">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => !on && onPick(t.id)}
              className={
                'inline-flex min-h-[46px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pt-0.5 text-[16px] transition-colors focus-visible:outline-offset-[-2px] ' +
                (on ? 'border-phase font-semibold' : 'border-transparent text-muted hover:text-ink')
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

function CoursePage({
  course, standfirst, aboutLabel = 'Sources and method', desk, controls, art, footer, totals, cta, children,
}: Props & {
  totals: { read: number; changed: number; total: number };
  cta?: { step: Step; stage: VolumeStage; label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  const more = [...(desk ? [desk] : []), { href: `${course.href}about/`, label: aboutLabel }];
  return (
    <>
      <Masthead trail={[{ href: '/', label: 'All courses' }]} share={totals.read / totals.total}>
        <div className={art ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center lg:gap-14' : ''}>
          <div className="max-w-[46rem]">
            <h1 className={`mt-1 ${MASTHEAD_TITLE}`}>{course.title}</h1>
            {/* One line on phones, where the chapters matter more than the introduction. */}
            <p className="mt-2 text-[17px] leading-[1.45] text-white/85 sm:hidden">{course.covers}</p>
            <p className="mt-3 hidden text-[17px] leading-[1.45] text-white/85 [text-wrap:pretty] sm:block lg:text-[19px] [&_em]:not-italic">{standfirst}</p>
            <div className="mt-6 flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center">
              {cta && (
                <button type="button" onClick={cta.onClick} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-6 text-[17px] font-semibold text-[#0f2340] transition-colors hover:bg-white/90">
                  {cta.label}
                </button>
              )}
              <p className="text-[15px] leading-snug text-white/80">
                {totals.read === 0 ? (
                  `${totals.total} topics, none read yet`
                ) : (
                  <>
                    {totals.read} of {totals.total} topics read
                    {totals.changed > 0 && `, ${totals.changed} updated since`}
                  </>
                )}
                {cta && totals.read > 0 && (
                  <span className="block text-white">
                    Next: {cta.stage.index}. {cta.stage.steps[0].id === cta.step.id ? cta.stage.title : cta.step.title}
                  </span>
                )}
              </p>
            </div>
          </div>
          {art && (
            <img
              src={figureSrc(art.src, 800)}
              srcSet={figureSrcSet(art.src)}
              sizes="(min-width: 1024px) 400px, 1px"
              width={art.width}
              height={art.height}
              alt=""
              loading="lazy"
              decoding="async"
              className="hidden h-auto w-full rounded lg:block"
            />
          )}
        </div>
      </Masthead>
      <main className={`${FRAME} flex flex-col gap-9 pb-14 pt-8 lg:gap-14 lg:pb-20 lg:pt-14`}>
        {controls && <div>{controls}</div>}
        {children}
        <MarginSection title="About this course">
          <ul>
            {more.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} className="group flex min-h-14 items-center justify-between gap-4 py-3 text-[17px] font-semibold">
                  <span className="underline-offset-4 group-hover:underline">{l.label}</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.75} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </MarginSection>
      </main>
      <footer className="border-t border-line">
        <p className={`${FRAME} py-6 text-[15px] leading-normal text-muted`}>{footer} Your reading progress is kept in this browser.</p>
      </footer>
    </>
  );
}
