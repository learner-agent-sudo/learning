import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SectionTitle } from './Bullets';

export interface DeeperLink {
  href: string;
  title: string;
  // Where the link goes, e.g. "Chapter 7" or "Banking course".
  where: string;
  why: string;
}

/** Links from an overview chapter to the chapters that cover each point in depth. */
export function GoDeeper({ links, id }: { links: DeeperLink[]; id?: string }) {
  if (!links.length) return null;
  return (
    <section id={id} className="mt-12">
      <SectionTitle>Go deeper</SectionTitle>
      <ul className="border-t border-line">
        {links.map((l) => {
          // A hash link stays on this page; the hashchange event selects the chapter.
          const Anchor = l.href.startsWith('#') ? 'a' : Link;
          return (
            <li key={l.href}>
              <Anchor
                href={l.href}
                className="group grid border-b border-line py-4 xl:grid-cols-[12.5rem_minmax(0,1fr)] xl:gap-x-10"
              >
                <span className="text-[15px] leading-[1.4] text-muted xl:text-[16px]">{l.where}</span>
                <span className="mt-0.5 flex items-start justify-between gap-2 text-[17px] font-semibold leading-snug text-phase underline-offset-4 group-hover:underline xl:mt-0">
                  {l.title}
                  <ArrowRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-phase"
                    aria-hidden
                  />
                </span>
                <span className="mt-1 max-w-[42rem] text-[16px] leading-normal xl:col-start-2">{l.why}</span>
              </Anchor>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
