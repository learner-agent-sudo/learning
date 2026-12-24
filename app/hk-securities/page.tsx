'use client';

import { CAP571_ANATOMY, SECURITIES_PHASES, SECURITIES_STAGES, SECURITIES_TABS, defineSecuritiesTerm } from '@/lib/securities';
import { SecuritiesAfter, SecuritiesBefore, SecuritiesTabs } from '@/components/securities/SecuritiesStage';
import { TONES } from '@/lib/theme';
import { securitiesVolumeStage } from '@/lib/securitiesOutline';
import { REGULATION_ABBR } from '@/lib/abbreviations';
import { AbbrProvider } from '@/components/AbbrContext';
import { GlossaryProvider } from '@/components/GlossaryContext';
import { Volume } from '@/components/volume/Volume';
import type { Group } from '@/components/volume/types';

// Module-level so hooks get stable inputs.
const GROUPS: Group[] = Object.entries(SECURITIES_PHASES).map(([id, p]) => ({ id, label: p.label }));
const STAGES = SECURITIES_STAGES.map(securitiesVolumeStage);
const TABS: string[] = [...SECURITIES_TABS];
const byId = (id: string) => SECURITIES_STAGES.find((s) => s.id === id)!;

export default function HkSecuritiesPage() {
  return (
    <GlossaryProvider value={defineSecuritiesTerm}>
      <AbbrProvider value={REGULATION_ABBR}>
        <Volume
          module="hk-securities"
          title="HK securities regulation"
          name="HK securities"
          scope="Hong Kong. Securities and Futures Ordinance (Cap. 571). SFC."
          standfirst={
            <>
              The SFO from the seat of counsel at a <em>bank registered with the SFC</em>: what the law says, how the SFC and the
              HKMA apply it, and what you do about it.
            </>
          }
          tone={TONES.plum}
          groups={GROUPS}
          stages={STAGES}
          tabIds={TABS}
          aboutHref="/hk-securities/about/"
          footer={
            <>
              Study material, not legal advice.
              {CAP571_ANATOMY && ` Securities and Futures Ordinance text as at ${CAP571_ANATOMY.versionDate}.`}
            </>
          }
          before={(id, _step, pos) => <SecuritiesBefore stage={byId(id)} first={pos.first} />}
          after={(id, _step, pos) => <SecuritiesAfter stage={byId(id)} {...pos} />}
          renderTab={(id, ctx) => <SecuritiesTabs stage={byId(id)} ctx={ctx} />}
        />
      </AbbrProvider>
    </GlossaryProvider>
  );
}
