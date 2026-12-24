'use client';

import { CAP41_ANATOMY, INSURANCE_PHASES, INSURANCE_STAGES, INSURANCE_TABS, defineInsuranceTerm } from '@/lib/insurance';
import { InsuranceAfter, InsuranceBefore, InsuranceTabs } from '@/components/insurance/InsuranceStage';
import { TONES } from '@/lib/theme';
import { insuranceVolumeStage } from '@/lib/insuranceOutline';
import { REGULATION_ABBR } from '@/lib/abbreviations';
import { AbbrProvider } from '@/components/AbbrContext';
import { GlossaryProvider } from '@/components/GlossaryContext';
import { Volume } from '@/components/volume/Volume';
import type { Group } from '@/components/volume/types';

// Module-level so hooks get stable inputs.
const GROUPS: Group[] = Object.entries(INSURANCE_PHASES).map(([id, p]) => ({ id, label: p.label }));
const STAGES = INSURANCE_STAGES.map(insuranceVolumeStage);
const TABS: string[] = [...INSURANCE_TABS];
const byId = (id: string) => INSURANCE_STAGES.find((s) => s.id === id)!;

export default function HkInsurancePage() {
  return (
    <GlossaryProvider value={defineInsuranceTerm}>
      <AbbrProvider value={REGULATION_ABBR}>
        <Volume
          module="hk-insurance"
          title="HK insurance regulation"
          name="HK insurance"
          scope="Hong Kong. Insurance Ordinance (Cap. 41). IA."
          standfirst={
            <>
              The Insurance Ordinance from the seat of counsel at a <em>digital bank that wants to sell insurance in its app</em>:
              how the IA regulates insurers and intermediaries, where the HKMA comes in, and what the bank must do before launch.
            </>
          }
          tone={TONES.bronze}
          groups={GROUPS}
          stages={STAGES}
          tabIds={TABS}
          aboutHref="/hk-insurance/about/"
          footer={
            <>
              Study material, not legal advice.
              {CAP41_ANATOMY && ` Insurance Ordinance text as at ${CAP41_ANATOMY.versionDate}.`}
            </>
          }
          before={(id, _step, pos) => <InsuranceBefore stage={byId(id)} first={pos.first} />}
          after={(id, _step, pos) => <InsuranceAfter stage={byId(id)} {...pos} />}
          renderTab={(id, ctx) => <InsuranceTabs stage={byId(id)} ctx={ctx} />}
        />
      </AbbrProvider>
    </GlossaryProvider>
  );
}
