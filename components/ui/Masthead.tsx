import Link from 'next/link';
import { ThemeToggle } from '../ThemeToggle';

export interface Crumb {
  href: string;
  label: string;
}

/** Page width and side margins, shared by the masthead and what is under it. */
export const FRAME = 'mx-auto w-full max-w-[74rem] px-5 sm:px-8 lg:px-10';

export function Crumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav aria-label="You are in" className="flex min-w-0 flex-wrap items-center text-[15px] text-white/75">
      {trail.map((c, i) => (
        <span key={c.href} className="inline-flex min-w-0 items-center">
          {i > 0 && (
            <span aria-hidden className="px-2.5 text-white/45">
              /
            </span>
          )}
          <Link href={c.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline">
            {c.label}
          </Link>
        </span>
      ))}
    </nav>
  );
}

interface Props {
  // Pages above this one.
  trail?: Crumb[];
  // Share of the course read; it fills the masthead's bottom edge.
  share?: number;
  children: React.ReactNode;
}

/** The band every page opens with: the portal's name, where the page sits, and its title. */
export function Masthead({ trail, share, children }: Props) {
  return (
    <header className="masthead relative">
      <div className="border-b border-white/15">
        <div className={`${FRAME} flex h-14 items-center justify-between gap-4`}>
          <Link href="/" className="font-display text-[19px] font-semibold tracking-[-0.005em]">
            Learning portal
          </Link>
          <ThemeToggle className="-mr-2.5" />
        </div>
      </div>
      <div className={`${FRAME} pb-8 lg:pb-12 ${trail ? 'pt-2 lg:pt-4' : 'pt-7 lg:pt-12'}`}>
        {trail && <Crumbs trail={trail} />}
        {children}
      </div>
      {!!share && <span aria-hidden className="absolute bottom-0 left-0 h-1 bg-[#8fb8f0] transition-[width] duration-500" style={{ width: `${share * 100}%` }} />}
    </header>
  );
}

export const MASTHEAD_TITLE = 'font-display text-[31px] font-semibold leading-[1.15] tracking-[-0.012em] [text-wrap:balance] sm:text-[38px] lg:text-[46px] lg:leading-[1.1]';
