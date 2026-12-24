import { Cpu, Smartphone, TriangleAlert } from 'lucide-react';
import { CAP155_ANATOMY, statuteExtract, type BankingStage as Stage } from '@/lib/banking';
import { NOTE_CARDS, bankIdBase, bankingOutline } from '@/lib/bankingOutline';
import { ActAnatomy } from '../ui/ActAnatomy';
import { DraftNotice } from '../ui/DraftNotice';
import { NoteCard } from '../ui/NoteCard';
import { AbbrKey } from '../ui/AbbrKey';
import { ReferenceTabs } from '../volume/ReferenceTabs';
import type { TabContext } from '../volume/types';
import { ActivityKit } from './ActivityKit';
import { IncidentClocks } from './IncidentClocks';
import { MaterialityTool } from './MaterialityTool';
import { VendorKit } from './VendorKit';

export function BankingBefore({ stage, first }: { stage: Stage; first: boolean }) {
  return first && stage.review === 'draft' ? <DraftNotice regulator="HKMA" /> : null;
}

export function BankingAfter({ stage, first, last }: { stage: Stage; first: boolean; last: boolean }) {
  return (
    <>
      {first && <AbbrKey stage={stage} />}
      {last && stage.id === 'map' && <ActAnatomy anatomy={CAP155_ANATOMY} name="Banking Ordinance" />}
    </>
  );
}

export function BankingTabs({ stage, ctx }: { stage: Stage; ctx: TabContext }) {
  const idBase = bankIdBase(stage.id);
  return (
    <ReferenceTabs
      ctx={ctx}
      stage={stage}
      module="hk-banking"
      volume="HK banking"
      lookup={statuteExtract}
      provisionNote="Statute cards include the official text. HKMA guidance is summarised in our own words, with a link to the source."
      sections={bankingOutline(stage).find((t) => t.id === ctx.tab)?.sections ?? []}
      tools={{
        vendors: () => stage.vendorKit && <VendorKit kit={stage.vendorKit} stageId={stage.id} />,
        materiality: () => stage.materialityKit && <MaterialityTool kit={stage.materialityKit} />,
        incidents: () => stage.incidentKit && <IncidentClocks kit={stage.incidentKit} />,
        activities: () => stage.activityKit && <ActivityKit kit={stage.activityKit} />,
      }}
      notes={
        <>
          <NoteCard id={`${idBase}-${NOTE_CARDS.it.key}`} title={NOTE_CARDS.it.label} subtitle="Where law meets the stack" icon={Cpu} items={stage.itAngle} />
          <NoteCard
            id={`${idBase}-${NOTE_CARDS.vb.key}`}
            title={NOTE_CARDS.vb.label}
            subtitle="What changes for a bank without branches"
            icon={Smartphone}
            items={stage.virtualBankNotes}
          />
          <NoteCard
            id={`${idBase}-${NOTE_CARDS.pitfalls.key}`}
            title={NOTE_CARDS.pitfalls.label}
            subtitle="Where banks and their counsel get caught"
            icon={TriangleAlert}
            items={stage.pitfalls}
          />
        </>
      }
    />
  );
}
