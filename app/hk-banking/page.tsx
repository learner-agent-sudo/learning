'use client';

import { BANKING_STAGES, BANKING_TABS, CAP155_ANATOMY, PHASES, defineBankingTerm } from '@/lib/banking';
import { BankingAfter, BankingBefore, BankingTabs } from '@/components/banking/BankingStage';
import { COURSES } from '@/lib/courses';
import { bankingVolumeStage } from '@/lib/bankingOutline';
import { REGULATION_ABBR } from '@/lib/abbreviations';
import { AbbrProvider } from '@/components/AbbrContext';
import { GlossaryProvider } from '@/components/GlossaryContext';
import { Volume } from '@/components/volume/Volume';
import type { Group } from '@/components/volume/types';

// Module-level so hooks get stable inputs.
const GROUPS: Group[] = Object.entries(PHASES).map(([id, p]) => ({ id, label: p.label }));
const STAGES = BANKING_STAGES.map(bankingVolumeStage);
const TABS: string[] = [...BANKING_TABS];
const byId = (id: string) => BANKING_STAGES.find((s) => s.id === id)!;

export default function HkBankingPage() {
  return (
    <GlossaryProvider value={defineBankingTerm}>
      <AbbrProvider value={REGULATION_ABBR}>
        <Volume
          course={COURSES.hkBanking}
          standfirst={
            <>
              The rulebook from the seat of counsel at a <em>digital bank</em>: what the law says, how the HKMA applies it, and what
              you do about it.
            </>
          }
          groups={GROUPS}
          stages={STAGES}
          tabIds={TABS}
          footer={
            <>
              Study material, not legal advice. &ldquo;Digital bank&rdquo; is the HKMA&apos;s term since 25 October 2024 for what
              were called virtual banks.
              {CAP155_ANATOMY && ` Banking Ordinance text as at ${CAP155_ANATOMY.versionDate}.`}
            </>
          }
          before={(id, _step, pos) => <BankingBefore stage={byId(id)} first={pos.first} />}
          after={(id, _step, pos) => <BankingAfter stage={byId(id)} {...pos} />}
          renderTab={(id, ctx) => <BankingTabs stage={byId(id)} ctx={ctx} />}
        />
      </AbbrProvider>
    </GlossaryProvider>
  );
}
