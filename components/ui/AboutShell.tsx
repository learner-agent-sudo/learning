import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toneVars, type Tone } from '@/lib/theme';
import { ThemeToggle } from '../ThemeToggle';

interface Props {
  backHref: string;
  backLabel: string;
  kicker: string;
  title: string;
  tone: Tone;
  children: React.ReactNode;
}

// Typography for the plain markup inside about pages.
const PROSE =
  'mt-6 space-y-4 text-[17px] leading-[1.55] [&_a]:font-semibold [&_a]:text-module [&_a]:underline [&_a]:underline-offset-2 ' +
  '[&_h2]:!mt-10 [&_h2]:text-[24px] [&_h2]:font-bold [&_h2]:tracking-[-0.01em] [&_h2]:text-ink ' +
  '[&_ul]:space-y-2.5 [&_ul]:pl-1 [&_li]:relative [&_li]:pl-5 ' +
  "[&_li]:before:absolute [&_li]:before:left-0.5 [&_li]:before:top-[0.65em] [&_li]:before:h-1.5 [&_li]:before:w-1.5 [&_li]:before:rounded-full [&_li]:before:bg-module [&_li]:before:content-[''] " +
  '[&_code]:rounded [&_code]:bg-ink/5 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[15px]';

export function AboutShell({ backHref, backLabel, kicker, title, tone, children }: Props) {
  return (
    <div style={toneVars('--module', tone)}>
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-4 lg:pt-8">
        <div className="flex items-center justify-between gap-4">
          <Link href={backHref} className="inline-flex min-h-11 items-center gap-2 font-semibold">
            <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden />
            {backLabel}
          </Link>
          <ThemeToggle />
        </div>
        <p className="kicker mt-6">{kicker}</p>
        <h1 className="mt-1 text-[32px] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[44px]">{title}</h1>
        <div className={PROSE}>{children}</div>
      </main>
    </div>
  );
}
