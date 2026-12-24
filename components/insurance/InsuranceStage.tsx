import { Cpu, Landmark, TriangleAlert } from 'lucide-react';
import { CAP41_ANATOMY, deeperLinks, insuranceExtract, type InsuranceStage as Stage } from '@/lib/insurance';
import { INS_NOTE_CARDS, insIdBase, insuranceOutline } from '@/lib/insuranceOutline';
import { ActivityKit } from '../banking/ActivityKit';
import { StatuteLookupProvider } from '../banking/Sources';
import { ActAnatomy } from '../ui/ActAnatomy';
import { DraftNotice } from '../ui/DraftNotice';
import { GoDeeper } from '../ui/GoDeeper';
import { NoteCard } from '../ui/NoteCard';
import { AbbrKey } from '../ui/AbbrKey';
import { ReferenceTabs } from '../volume/ReferenceTabs';
import type { TabContext } from '../volume/types';

export function InsuranceBefore({ stage, first }: { stage: Stage; first: boolean }) {
  return first && stage.review === 'draft' ? <DraftNotice regulator="IA, HKMA and SFC" /> : null;
}

export function InsuranceAfter({ stage, first, last }: { stage: Stage; first: boolean; last: boolean }) {
  return (
    <>
      {first && <AbbrKey stage={stage} />}
      {last && <GoDeeper links={deeperLinks(stage)} id={`${insIdBase(stage.id)}-deeper`} />}
      {last && stage.id === 'map' && <ActAnatomy anatomy={CAP41_ANATOMY} name="Insurance Ordinance" />}
    </>
  );
}

export function InsuranceTabs({ stage, ctx }: { stage: Stage; ctx: TabContext }) {
  const idBase = insIdBase(stage.id);
  const N = INS_NOTE_CARDS;
  return (
    <ReferenceTabs
      ctx={ctx}
      stage={stage}
      module="hk-insurance"
      volume="HK insurance"
      lookup={insuranceExtract}
      provisionNote="Statute cards include the official text. IA, HKMA and SFC material is summarised in our own words, with a link to the source where we have one."
      sections={insuranceOutline(stage).find((t) => t.id === ctx.tab)?.sections ?? []}
      tools={{
        launch: () =>
          stage.activityKit && (
            <StatuteLookupProvider value={insuranceExtract}>
              <ActivityKit
                kit={stage.activityKit}
                storage="hk-insurance"
                title={stage.title.split(':')[0]}
                idBase={`${idBase}-launch`}
                routeTitle="The legal route to launch"
                searchHint="e.g. broker, referral, ILAS, premium financing"
              />
            </StatuteLookupProvider>
          ),
      }}
      notes={
        <>
          <NoteCard id={`${idBase}-${N.it.key}`} title={N.it.label} subtitle="Where law meets the stack" icon={Cpu} items={stage.itAngle} />
          <NoteCard id={`${idBase}-${N.bank.key}`} title={N.bank.label} subtitle="What changes when a bank is the intermediary" icon={Landmark} items={stage.bankNotes} />
          <NoteCard id={`${idBase}-${N.pitfalls.key}`} title={N.pitfalls.label} subtitle="Where firms and their counsel get caught" icon={TriangleAlert} items={stage.pitfalls} />
        </>
      }
    />
  );
}
