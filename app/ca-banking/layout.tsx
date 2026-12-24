import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Canadian banking regulation | Learning portal',
  description:
    'The Bank Act and OSFI rulebook, with the vendor and third-party contract kit, for counsel at a digital bank in Canada.',
};

export default function CaBankingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
