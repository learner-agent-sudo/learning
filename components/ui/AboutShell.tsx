import type { Course } from '@/lib/courses';
import { FRAME, Masthead, MASTHEAD_TITLE } from './Masthead';

interface Props {
  course: Course;
  title: string;
  children: React.ReactNode;
}

// Typography for the plain markup inside about pages.
const PROSE =
  'max-w-[44rem] space-y-4 text-[17px] leading-[1.55] lg:text-[18px] [&_a]:text-module [&_a]:underline [&_a]:underline-offset-2 ' +
  '[&_h2]:!mt-11 [&_h2]:font-display [&_h2]:text-[23px] [&_h2]:font-semibold [&_h2]:leading-tight lg:[&_h2]:text-[27px] ' +
  '[&_ul]:space-y-2.5 [&_li]:relative [&_li]:pl-5 ' +
  "[&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.72em] [&_li]:before:h-px [&_li]:before:w-2.5 [&_li]:before:bg-muted [&_li]:before:content-[''] " +
  '[&_code]:rounded [&_code]:bg-ink/5 [&_code]:px-1 [&_code]:text-[0.94em]';

/** A page about a course: its sources, method and limits. */
export function AboutShell({ course, title, children }: Props) {
  return (
    <>
      <Masthead
        trail={[
          { href: '/', label: 'All courses' },
          { href: course.href, label: course.title },
        ]}
      >
        <h1 className={`mt-1 ${MASTHEAD_TITLE}`}>{title}</h1>
      </Masthead>
      <main className={`${FRAME} pb-16 pt-8 lg:pb-24 lg:pt-14`}>
        <div className={PROSE}>{children}</div>
      </main>
    </>
  );
}
