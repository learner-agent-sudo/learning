import { ChevronDown, TriangleAlert } from 'lucide-react';

/** Shown on a chapter whose guidance references still await the independent fact-check. */
export function DraftNotice({ regulator, what }: { regulator?: string; what?: string }) {
  return (
    <details className="group border-y border-line text-[16px]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 py-2.5 [&::-webkit-details-marker]:hidden">
        <TriangleAlert className="h-[18px] w-[18px] shrink-0 text-amber-700 dark:text-amber-300" aria-hidden />
        <strong className="flex-1 font-semibold leading-snug">Independent fact-check pending</strong>
        <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" strokeWidth={1.75} aria-hidden />
      </summary>
      <p className="max-w-[44rem] pb-4 leading-normal text-ink/85">
        Statute citations in this chapter are matched against the official text and the chapter has had an editorial
        review, but its {what ?? `${regulator} guidance references`}, dates and figures have not yet been independently confirmed.
      </p>
    </details>
  );
}
