'use client';

import { SW_PHASES, SW_STAGES, SW_TABS, USC17_ANATOMY, defineSwTerm } from '@/lib/softwareIp';
import { markForDesk, SwAfter, SwBefore, SwTabs } from '@/components/software-ip/SwStage';
import { TONES } from '@/lib/theme';
import { swVolumeStage } from '@/lib/softwareIpOutline';
import { SW_ABBR } from '@/lib/abbreviations';
import { AbbrProvider } from '@/components/AbbrContext';
import { GlossaryProvider } from '@/components/GlossaryContext';
import { Volume } from '@/components/volume/Volume';
import type { Group } from '@/components/volume/types';

// Module-level so hooks get stable inputs.
const GROUPS: Group[] = Object.entries(SW_PHASES).map(([id, p]) => ({ id, label: p.label }));
const STAGES = SW_STAGES.map(swVolumeStage);
const TABS: string[] = [...SW_TABS];
const byId = (id: string) => SW_STAGES.find((s) => s.id === id)!;

export default function SoftwareIpPage() {
  return (
    <GlossaryProvider value={defineSwTerm}>
      <AbbrProvider value={SW_ABBR}>
        <Volume
          module="software-ip"
          title="Open source and software IP"
          name="Software IP"
          scope="United States and Hong Kong. Copyright, patents, trade secrets, open source."
          standfirst={
            <>
              Who owns the bank&apos;s code, what an <em>open source licence</em> asks of it, and how to use, release, buy and defend
              software, from the seat of counsel at a <em>bank or fintech</em>, with a <em>Hong Kong law</em> tab on every stage and
              notes on the EU, the UK and Canada.
            </>
          }
          tone={TONES.amber}
          groups={GROUPS}
          stages={STAGES}
          tabIds={TABS}
          aboutHref="/software-ip/about/"
          desk={{ href: '/software-ip/desk/', label: 'The Desk: interview questions' }}
          art={{ src: '/figures/software-ip/learning-hub', width: 2000, height: 1125 }}
          footer={
            <>
              Study material, not legal advice. US federal law with state examples, and Hong Kong law; other places are noted, not
              covered.
              {USC17_ANATOMY && ` U.S. Code text from GovInfo's annual edition, current through ${USC17_ANATOMY.versionDate}; not the official version.`}
            </>
          }
          before={(id, stepId, pos) => <SwBefore stage={byId(id)} stepId={stepId} first={pos.first} />}
          after={(id, _step, pos) => <SwAfter stage={byId(id)} {...pos} />}
          renderTab={(id, ctx) => <SwTabs stage={byId(id)} volumeStage={STAGES.find((s) => s.id === id)!} ctx={ctx} />}
          onMark={markForDesk}
        />
      </AbbrProvider>
    </GlossaryProvider>
  );
}
