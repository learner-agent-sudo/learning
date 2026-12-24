import { ChevronDown, TriangleAlert } from 'lucide-react';

/** Shown on a stage whose guidance references still await the independent fact-check. */
export function DraftNotice({ regulator, what }: { regulator?: string; what?: string }) {
  return (
    <details className="group rounded-2xl bg-panel text-[15px]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
        <TriangleAlert className="h-[18px] w-[18px] shrink-0 text-amber-700 dark:text-amber-300" aria-hidden />
        <strong className="flex-1 font-semibold leading-snug">Independent fact-check pending</strong>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <p className="px-4 pb-3.5 leading-normal">
        Statute citations in this stage are matched against the official text and the stage has had an editorial
        review, but its {what ?? `${regulator} guidance references`}, dates and figures have not yet been independently confirmed.
      </p>
    </details>
  );
}
