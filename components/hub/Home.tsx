'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import type { Course } from '@/lib/courses';
import { loadSaved, loadSteps, statusOf, tally, type StepRecord, type StepRef } from '@/lib/steps';
import { loadLast } from '@/lib/useStudyState';
import { MarginSection, RuleFill } from '../ui/MarginSection';
import { FRAME, Masthead, MASTHEAD_TITLE } from '../ui/Masthead';

export interface HomeStage {
  id: string;
  index: number;
  title: string;
  steps: StepRef[];
  // Sections on another tab that are marked one by one.
  extra?: StepRef[];
}

export interface HomeCourse extends Course {
  stages: HomeStage[];
}

export interface HomeField {
  title: string;
  courses: HomeCourse[];
}

export interface HomeLink {
  title: string;
  covers: string;
  size: string;
  href: string;
  // A page outside the app, which needs a plain link.
  plain?: boolean;
}

interface Found {
  course: HomeCourse;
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

const linkTo = ({ course, stage, step }: Found) => `${course.href}#${stage.id}/${step.tab ?? FIRST_TAB}/${step.id}`;
// A chapter's first topic is its summary, so it goes by the chapter's name.
const titleOf = ({ stage, step }: Found) => (stage.steps[0]?.id === step.id ? stage.title : step.title);

/** Every course, always first and in the same order; what this reader has under way comes after. */
export function Home({ fields, practice }: { fields: HomeField[]; practice: HomeLink[] }) {
  const [state, setState] = useState<State | null>(null);

  useIsoLayoutEffect(() => {
    const courses = fields.flatMap((f) => f.courses);
    const read = () => {
      let last: State['last'] = null;
      let at = -1;
      for (const c of courses) {
        const l = loadLast(c.module);
        if (l && l.at > at && c.stages.some((s) => s.id === l.stage)) {
          last = { module: c.module, stage: l.stage };
          at = l.at;
        }
      }
      setState({
        records: Object.fromEntries(courses.map((c) => [c.module, loadSteps(c.module)])),
        saved: Object.fromEntries(courses.map((c) => [c.module, loadSaved(c.module)])),
        last,
      });
    };
    read();
    // Coming back with the browser's Back button can restore an old copy of the page.
    const onShow = (e: PageTransitionEvent) => e.persisted && read();
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [fields]);

  const courses = fields.flatMap((f) => f.courses);
  const rec = (c: HomeCourse) => state?.records[c.module] ?? {};
  const everything = (test: (c: HomeCourse, s: StepRef) => boolean): Found[] =>
    courses.flatMap((course) =>
      course.stages.flatMap((stage) =>
        [...stage.steps, ...(stage.extra ?? [])].filter((step) => test(course, step)).map((step) => ({ course, stage, step }))
      )
    );

  // Carry on in the course last open: the chapter last open, or the first one after it with something left.
  const lastCourse = courses.find((c) => c.module === state?.last?.module);
  const cont: Found[] = [];
  if (lastCourse) {
    const from = lastCourse.stages.findIndex((s) => s.id === state?.last?.stage);
    for (const stage of [...lastCourse.stages.slice(from), ...lastCourse.stages.slice(0, from)]) {
      const step = stage.steps.find((s) => statusOf(rec(lastCourse), s) === 'todo');
      if (step) {
        cont.push({ course: lastCourse, stage, step });
        break;
      }
    }
  }
  const changed = everything((c, s) => statusOf(rec(c), s) === 'changed');
  const saved = everything((c, s) => !!state?.saved[c.module]?.includes(s.id));

  return (
    <div data-boot={state ? undefined : '1'}>
      <Masthead>
        <h1 className={MASTHEAD_TITLE}>Courses</h1>
        <p className="mt-2 text-[17px] leading-normal text-white/80 [text-wrap:balance] lg:mt-3 lg:text-[19px]">
          Financial regulation, transactions and technology law for <span className="whitespace-nowrap">in-house</span> counsel.
        </p>
      </Masthead>

      <main className={`${FRAME} flex flex-col gap-10 pb-14 pt-8 lg:gap-16 lg:pb-20 lg:pt-14`}>
        {fields.map((f) => (
          <MarginSection key={f.title} title={f.title}>
            <ul>
              {f.courses.map((c) => (
                <CourseRow key={c.module} course={c} rec={rec(c)} />
              ))}
            </ul>
          </MarginSection>
        ))}

        <MarginSection title="Practice">
          <ul>
            {practice.map((p) => {
              const row = (
                <Row title={p.title} covers={p.covers}>
                  {p.size}
                </Row>
              );
              return (
                <li key={p.href} className="border-b border-line">
                  {p.plain ? (
                    <a href={p.href} className={ROW}>
                      {row}
                    </a>
                  ) : (
                    <Link href={p.href} className={ROW}>
                      {row}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </MarginSection>

        {cont.length > 0 && <Topics title="Continue reading" items={cont} next />}
        {changed.length > 0 && <Topics title="Updated since you read" items={changed} marked />}
        {saved.length > 0 && <Topics title="Saved for later" items={saved} />}
      </main>
    </div>
  );
}

const ROW = 'group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-[15px] lg:grid-cols-[minmax(0,1fr)_9rem_auto] lg:gap-x-8 lg:py-[22px]';

function Row({ title, covers, children }: { title: string; covers: string; children: React.ReactNode }) {
  return (
    <>
      <span className="min-w-0">
        <span className="block font-display text-[18px] font-semibold leading-[1.3] tracking-[-0.005em] underline-offset-4 group-hover:underline lg:text-[24px]">{title}</span>
        <span className="mt-1 block text-[15px] leading-snug text-muted [text-wrap:pretty] lg:text-[17px]">{covers}</span>
        <span className="mt-1.5 block text-[15px] leading-snug lg:hidden">{children}</span>
      </span>
      <span className="hidden text-[16px] leading-snug lg:block">{children}</span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
    </>
  );
}

function CourseRow({ course, rec }: { course: HomeCourse; rec: StepRecord }) {
  const { read, changed, total } = tally(rec, course.stages.flatMap((s) => s.steps));
  return (
    <li className="relative border-b border-line">
      <Link href={course.href} className={ROW}>
        <Row title={course.title} covers={course.covers}>
          {read === 0 ? (
            <span className="text-muted">{course.stages.length} chapters</span>
          ) : read === total ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-phase">
              <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden /> All read
            </span>
          ) : (
            <span className="font-semibold tabular-nums">
              {read} of {total} read
            </span>
          )}
          {changed > 0 && <span className="changed ml-2 rounded px-1.5 lg:ml-0 lg:mt-1 lg:inline-block">{changed} updated</span>}
        </Row>
      </Link>
      <RuleFill read={read} total={total} />
    </li>
  );
}

function Topics({ title, items, marked, next }: { title: string; items: Found[]; marked?: boolean; next?: boolean }) {
  const [all, setAll] = useState(false);
  return (
    <MarginSection title={title}>
      <ul>
        {(all ? items : items.slice(0, SHOWN)).map((f) => (
          <li key={f.step.id} className="border-b border-line">
            <Link href={linkTo(f)} className="group flex min-h-[64px] items-center gap-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-semibold leading-snug underline-offset-4 group-hover:underline">
                  {marked ? <span className="changed rounded px-1">{titleOf(f)}</span> : titleOf(f)}
                </span>
                <span className="mt-0.5 block text-[15px] leading-snug text-muted">
                  {f.course.name}, chapter {f.stage.index}
                  {next && titleOf(f) !== f.stage.title && `: ${f.stage.title}`}
                  {f.step.tab === 'hongkong' && ', Hong Kong'}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {items.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className="mt-1 min-h-11 text-[15px] font-semibold text-phase">
          {all ? 'Show fewer' : `Show all ${items.length}`}
        </button>
      )}
    </MarginSection>
  );
}
