'use client';

import { Cpu, Smartphone, TriangleAlert } from 'lucide-react';
import { BANK_ACT_ANATOMY, CA_STRENGTH_TITLES, caExtract, type CaBankingStage as Stage } from '@/lib/caBanking';
import { CA_NOTE_CARDS as N, caIdBase, caOutline } from '@/lib/caBankingOutline';
import { ActAnatomy } from '../ui/ActAnatomy';
import { DraftNotice } from '../ui/DraftNotice';
import { NoteCard } from '../ui/NoteCard';
import { AbbrKey } from '../ui/AbbrKey';
import { IncidentClocks } from '../banking/IncidentClocks';
import { MaterialityTool } from '../banking/MaterialityTool';
import { OnboardingKit } from '../banking/OnboardingKit';
import { BankingModuleProvider } from '../banking/ModuleContext';
import { StatuteLookupProvider } from '../banking/Sources';
import { VendorKit } from '../banking/VendorKit';
import { ReferenceTabs } from '../volume/ReferenceTabs';
import type { TabContext } from '../volume/types';

// The banking tools keep their state under this volume's prefix and explain
// legal force in Canadian terms.
const MODULE = { storage: 'ca-banking', strengthTitles: CA_STRENGTH_TITLES };

export function CaBefore({ stage, first }: { stage: Stage; first: boolean }) {
  return first && stage.review === 'draft' ? <DraftNotice regulator="OSFI and agency" /> : null;
}

export function CaAfter({ stage, first, last }: { stage: Stage; first: boolean; last: boolean }) {
  return (
    <>
      {first && <AbbrKey stage={stage} />}
      {last && stage.id === 'map' && <ActAnatomy anatomy={BANK_ACT_ANATOMY} name="Bank Act" />}
    </>
  );
}

export function CaTabs({ stage, ctx }: { stage: Stage; ctx: TabContext }) {
  const idBase = caIdBase(stage.id);
  return (
    <BankingModuleProvider value={MODULE}>
      <StatuteLookupProvider value={caExtract}>
        <ReferenceTabs
          ctx={ctx}
          stage={stage}
          module="ca-banking"
          volume="Canadian banking"
          lookup={caExtract}
          provisionNote="Statute cards include the text of the Act or regulation from the Justice Laws Website. OSFI and other regulators' guidance is summarised in our own words, with a link to the source."
          sections={caOutline(stage).find((t) => t.id === ctx.tab)?.sections ?? []}
          tools={{
            review: () => stage.reviewKit && <OnboardingKit kit={stage.reviewKit} terms={[]} onGo={ctx.onJump} />,
            onboarding: () =>
              stage.onboardingKit && (
                <OnboardingKit kit={stage.onboardingKit} terms={stage.vendorKit?.terms ?? []} addendum={stage.vendorKit?.addendum} onGo={ctx.onJump} />
              ),
            vendors: () => stage.vendorKit && <VendorKit kit={stage.vendorKit} stageId={stage.id} />,
            materiality: () => stage.materialityKit && <MaterialityTool kit={stage.materialityKit} />,
            incidents: () => stage.incidentKit && <IncidentClocks kit={stage.incidentKit} />,
          }}
          notes={
            <>
              <NoteCard id={`${idBase}-${N.it.key}`} title={N.it.label} subtitle="Where law meets the stack" icon={Cpu} items={stage.itAngle} />
              <NoteCard id={`${idBase}-${N.vb.key}`} title={N.vb.label} subtitle="What changes for a bank without branches" icon={Smartphone} items={stage.virtualBankNotes} />
              <NoteCard id={`${idBase}-${N.pitfalls.key}`} title={N.pitfalls.label} subtitle="Where banks and their counsel get caught" icon={TriangleAlert} items={stage.pitfalls} />
            </>
          }
        />
      </StatuteLookupProvider>
    </BankingModuleProvider>
  );
}
