import { dayLabel, statusOf, type StepRecord, type StepRef } from '@/lib/steps';

/** "Not read yet", "You have read this" or "Changed since you read it on 3 Nov". */
export function StatusTag({ rec, step, ready }: { rec: StepRecord; step: StepRef; ready: boolean }) {
  const status = ready ? statusOf(rec, step) : 'todo';
  const day = rec[step.id]?.day;
  return (
    <span
      className={
        'inline-block rounded-md px-2 py-[3px] text-[15px] font-semibold leading-snug ' +
        (status === 'changed' ? 'changed' : status === 'read' ? 'tint text-phase' : 'bg-panel text-ink')
      }
    >
      {status === 'changed' ? `Changed since you read it on ${dayLabel(day)}` : status === 'read' ? `Read ${dayLabel(day)}` : 'Not read yet'}
    </span>
  );
}

/** One segment per step: filled once read, outlined where the reader is. */
export function Segments({ rec, steps, at, label, className = '' }: { rec: StepRecord; steps: StepRef[]; at?: string; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`flex gap-1 ${className}`}>
      {steps.map((s) => {
        const st = statusOf(rec, s);
        return (
          <span
            key={s.id}
            className={
              'h-2 min-w-0 flex-1 rounded border-2 ' +
              (st === 'read' ? 'border-phase bg-phase' : st === 'changed' ? 'border-phase bg-[#FFE27A]' : s.id === at ? 'border-phase' : 'border-off')
            }
          />
        );
      })}
    </div>
  );
}
