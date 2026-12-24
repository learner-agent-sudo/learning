import { dayLabel, statusOf, type StepRecord, type StepRef } from '@/lib/steps';

/** "Read on 3 Nov" or "Updated since you read it on 3 Nov"; nothing for a topic not read yet. */
export function StatusTag({ rec, step, ready }: { rec: StepRecord; step: StepRef; ready: boolean }) {
  const status = ready ? statusOf(rec, step) : 'todo';
  if (status === 'todo') return null;
  const day = dayLabel(rec[step.id].day);
  return status === 'changed' ? (
    <span className="changed rounded px-1.5 font-semibold">Updated since you read it on {day}</span>
  ) : (
    <span className="font-semibold text-phase">Read on {day}</span>
  );
}

/** One segment per topic: filled once read, half-filled where the reader is. */
export function Segments({ rec, steps, at, label, className = '' }: { rec: StepRecord; steps: StepRef[]; at?: string; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`flex h-[3px] gap-[3px] ${className}`}>
      {steps.map((s) => {
        const st = statusOf(rec, s);
        return (
          <span
            key={s.id}
            className={'min-w-0 flex-1 ' + (st === 'read' ? 'bg-phase' : st === 'changed' ? 'bg-[#E3B505]' : s.id === at ? 'bg-phase/50' : 'bg-line')}
          />
        );
      })}
    </div>
  );
}
