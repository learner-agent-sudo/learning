import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hong Kong banking regulation | Learning portal',
  description:
    'The Hong Kong Banking Ordinance and HKMA rulebook, for counsel at a digital bank.',
};

export default function HkBankingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
