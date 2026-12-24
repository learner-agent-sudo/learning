interface Props {
  title: string;
  id?: string;
  children: React.ReactNode;
}

/** A section with its heading in the margin on wide screens, as statute books set their side notes, and above it on phones. */
export function MarginSection({ title, id, children }: Props) {
  return (
    <section id={id} className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-12">
      <h2 className="border-b border-ink pb-2 text-[16px] font-semibold leading-snug lg:border-b-0 lg:border-t lg:pb-0 lg:pt-5">{title}</h2>
      <div className="min-w-0 lg:border-t lg:border-ink">{children}</div>
    </section>
  );
}

/** The rule under a row; it fills with colour as what the row stands for is read. */
export function RuleFill({ read, total }: { read: number; total: number }) {
  if (!read) return null;
  return <span aria-hidden className="absolute -bottom-px left-0 h-[3px] bg-phase transition-[width] duration-500" style={{ width: `${(read / total) * 100}%` }} />;
}
