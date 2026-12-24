'use client';

import { useState } from 'react';
import { MNA_TABS, STAGES as DEAL_STAGES, type DealType } from '@/lib/workflow';
import { TONES } from '@/lib/theme';
import { mnaVolumeStage } from '@/lib/mnaOutline';
import { MNA_ABBR } from '@/lib/abbreviations';
import { AbbrProvider } from '@/components/AbbrContext';
import { DealTypeSelector } from '@/components/DealTypeSelector';
import { MnaAfter, MnaTabs } from '@/components/mna/MnaStage';
import { Volume } from '@/components/volume/Volume';
import type { Group } from '@/components/volume/types';

// Module-level so hooks get stable inputs. Only the asset purchase path is written so far.
const GROUPS: Group[] = [
  { id: 'pre', label: 'Pre-deal' },
  { id: 'active', label: 'Active deal' },
  { id: 'post', label: 'Post-signing' },
];
const APA = DEAL_STAGES.filter((s) => s.dealTypes.includes('apa'));
const STAGES = APA.map(mnaVolumeStage);
const TABS: string[] = [...MNA_TABS];
const byId = (id: string) => APA.find((s) => s.id === id)!;

export default function Page() {
  const [dealType, setDealType] = useState<DealType>('apa');
  return (
    <AbbrProvider value={MNA_ABBR}>
      <Volume
        module="mna"
        title="Learning M&A"
        name="M&A"
        scope="U.S. private company. Asset Purchase Agreement."
        standfirst="A deal from first strategy memo to post-closing true-up, with the documents, real contract clauses and jargon at each stage."
        tone={TONES.navy}
        groups={GROUPS}
        stages={STAGES}
        tabIds={TABS}
        aboutHref="/mna/about/"
        aboutLabel="Sources and disclaimer"
        controls={<DealTypeSelector dealType={dealType} onChange={setDealType} />}
        footer="Educational visualiser, not legal advice. SPA and merger paths are coming; APA is complete."
        after={(id, _step, pos) => <MnaAfter stage={byId(id)} {...pos} />}
        renderTab={(id, ctx) => <MnaTabs stage={byId(id)} ctx={ctx} />}
      />
    </AbbrProvider>
  );
}
