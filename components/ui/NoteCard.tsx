import { Points } from '../volume/Points';

interface Props {
  // Anchor for the contents list.
  id?: string;
  title: string;
  subtitle?: string;
  items: string[];
}

/** One group of notes, read the same way as a topic: a label, one line, the rest behind a tap. */
export function NoteCard({ id, title, subtitle, items }: Props) {
  if (items.length === 0) return null;
  return (
    <section id={id}>
      <NoteHead title={title} subtitle={subtitle} />
      <Points points={items} className="mt-3" />
    </section>
  );
}

export function NoteHead({ title, subtitle }: Pick<Props, 'title' | 'subtitle'>) {
  return (
    <header>
      <h3 className="font-display text-[22px] font-semibold leading-tight lg:text-[25px]">{title}</h3>
      {subtitle && <p className="mt-1 text-[16px] leading-snug text-muted">{subtitle}</p>}
    </header>
  );
}
