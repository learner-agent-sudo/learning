interface Term {
  term: string;
  definition: string;
}

/** Definitions laid out in full, for reading rather than hovering. */
export function GlossaryGrid({ terms }: { terms: Term[] }) {
  return (
    <dl className="divide-y divide-line rounded-2xl bg-panel px-4">
      {terms.map((g) => (
        <div key={g.term} className="py-3.5">
          <dt className="text-[18px] font-bold leading-snug first-letter:uppercase">{g.term}</dt>
          <dd className="mt-0.5 text-[16px] leading-normal">{g.definition}</dd>
        </div>
      ))}
    </dl>
  );
}
