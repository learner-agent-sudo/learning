interface Term {
  term: string;
  definition: string;
}

/** Definitions laid out in full, for reading rather than hovering. */
export function GlossaryGrid({ terms }: { terms: Term[] }) {
  return (
    <dl className="border-t border-ink">
      {terms.map((g) => (
        <div key={g.term} className="border-b border-line py-4 xl:grid xl:grid-cols-[12.5rem_minmax(0,1fr)] xl:gap-x-10">
          <dt className="text-[17px] font-semibold leading-[1.4] first-letter:uppercase lg:text-[18px]">{g.term}</dt>
          <dd className="mt-1 max-w-[42rem] text-[17px] leading-[1.5] text-ink/85 xl:mt-0">{g.definition}</dd>
        </div>
      ))}
    </dl>
  );
}
