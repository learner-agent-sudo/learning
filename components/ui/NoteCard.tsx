import type { LucideIcon } from 'lucide-react';
import { Points } from '../volume/Points';

interface Props {
  // Anchor for the contents list.
  id?: string;
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  items: string[];
}

/** One group of notes, read the same way as a step: a label, one line, the rest behind a tap. */
export function NoteCard({ id, title, subtitle, icon, items }: Props) {
  if (items.length === 0) return null;
  return (
    <section id={id}>
      <NoteHead icon={icon} title={title} subtitle={subtitle} />
      <Points points={items} className="mt-3" />
    </section>
  );
}

export function NoteHead({ icon: Icon, title, subtitle }: Pick<Props, 'icon' | 'title' | 'subtitle'>) {
  return (
    <header className="flex items-start gap-3">
      <span className="tint flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-phase">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="text-[22px] font-bold leading-tight tracking-[-0.01em]">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[15px] leading-snug text-muted">{subtitle}</p>}
      </div>
    </header>
  );
}
