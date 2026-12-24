'use client';

import { BANK_ACT_ANATOMY, CA_PHASES, CA_STAGES, CA_TABS, defineCaTerm } from '@/lib/caBanking';
import { CaAfter, CaBefore, CaTabs } from '@/components/ca-banking/CaBankingStage';
import { TONES } from '@/lib/theme';
import { caVolumeStage } from '@/lib/caBankingOutline';
import { CA_ABBR } from '@/lib/abbreviations';
import { AbbrProvider } from '@/components/AbbrContext';
import { GlossaryProvider } from '@/components/GlossaryContext';
import { Volume } from '@/components/volume/Volume';
import type { Group } from '@/components/volume/types';

// Module-level so hooks get stable inputs.
const GROUPS: Group[] = Object.entries(CA_PHASES).map(([id, p]) => ({ id, label: p.label }));
const STAGES = CA_STAGES.map(caVolumeStage);
const TABS: string[] = [...CA_TABS];
const byId = (id: string) => CA_STAGES.find((s) => s.id === id)!;

export default function CaBankingPage() {
  return (
    <GlossaryProvider value={defineCaTerm}>
      <AbbrProvider value={CA_ABBR}>
        <Volume
          module="ca-banking"
          title="Canadian banking regulation"
          name="Canadian banking"
          scope="Canada. Bank Act (S.C. 1991, c. 46). OSFI."
          standfirst={
            <>
              The rulebook from the seat of counsel at a <em>digital bank</em> in Canada, with the weight on its{' '}
              <em>vendors and partners</em>: what the Bank Act and OSFI require of the contracts, and how that differs from Hong
              Kong.
            </>
          }
          tone={TONES.brick}
          groups={GROUPS}
          stages={STAGES}
          tabIds={TABS}
          aboutHref="/ca-banking/about/"
          footer={
            <>
              Study material, not legal advice. Canada has no separate licence for a digital bank: it is a bank under the Bank Act
              that serves customers mainly through an app.
              {BANK_ACT_ANATOMY && ` Bank Act text current to ${BANK_ACT_ANATOMY.versionDate}; not the official version.`}
            </>
          }
          before={(id, _step, pos) => <CaBefore stage={byId(id)} first={pos.first} />}
          after={(id, _step, pos) => <CaAfter stage={byId(id)} {...pos} />}
          renderTab={(id, ctx) => <CaTabs stage={byId(id)} ctx={ctx} />}
        />
      </AbbrProvider>
    </GlossaryProvider>
  );
}
