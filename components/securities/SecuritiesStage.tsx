import { Cpu, Landmark, TriangleAlert } from 'lucide-react';
import { CAP571_ANATOMY, deeperLinks, sfoExtract, type SecuritiesStage as Stage } from '@/lib/securities';
import { SEC_NOTE_CARDS, secIdBase, securitiesOutline } from '@/lib/securitiesOutline';
import { ActivityKit } from '../banking/ActivityKit';
import { StatuteLookupProvider } from '../banking/Sources';
import { ActAnatomy } from '../ui/ActAnatomy';
import { DraftNotice } from '../ui/DraftNotice';
import { GoDeeper } from '../ui/GoDeeper';
import { NoteCard } from '../ui/NoteCard';
import { AbbrKey } from '../ui/AbbrKey';
import { ReferenceTabs } from '../volume/ReferenceTabs';
import type { TabContext } from '../volume/types';

export function SecuritiesBefore({ stage, first }: { stage: Stage; first: boolean }) {
  return first && stage.review === 'draft' ? <DraftNotice regulator="SFC and HKMA" /> : null;
}

export function SecuritiesAfter({ stage, first, last }: { stage: Stage; first: boolean; last: boolean }) {
  return (
    <>
      {first && <AbbrKey stage={stage} />}
      {last && <GoDeeper links={deeperLinks(stage)} id={`${secIdBase(stage.id)}-deeper`} />}
      {last && stage.id === 'map' && <ActAnatomy anatomy={CAP571_ANATOMY} name="Securities and Futures Ordinance" />}
    </>
  );
}

export function SecuritiesTabs({ stage, ctx }: { stage: Stage; ctx: TabContext }) {
  const idBase = secIdBase(stage.id);
  const N = SEC_NOTE_CARDS;
  return (
    <ReferenceTabs
      ctx={ctx}
      stage={stage}
      module="hk-securities"
      volume="HK securities"
      lookup={sfoExtract}
      provisionNote="Statute cards include the official text. SFC, HKMA and HKEX material is summarised in our own words, with a link to the source where we have one."
      sections={securitiesOutline(stage).find((t) => t.id === ctx.tab)?.sections ?? []}
      tools={{
        launch: () =>
          stage.activityKit && (
            <StatuteLookupProvider value={sfoExtract}>
              <ActivityKit
                kit={stage.activityKit}
                storage="hk-securities"
                title={stage.title.split(':')[0]}
                idBase={`${idBase}-launch`}
                routeTitle="The legal route to launch"
                searchHint="e.g. margin, IPO, custody, robo-advice"
              />
            </StatuteLookupProvider>
          ),
      }}
      notes={
        <>
          <NoteCard id={`${idBase}-${N.it.key}`} title={N.it.label} subtitle="Where law meets the stack" icon={Cpu} items={stage.itAngle} />
          <NoteCard id={`${idBase}-${N.bank.key}`} title={N.bank.label} subtitle="What changes for a registered institution" icon={Landmark} items={stage.bankNotes} />
          <NoteCard id={`${idBase}-${N.pitfalls.key}`} title={N.pitfalls.label} subtitle="Where firms and their counsel get caught" icon={TriangleAlert} items={stage.pitfalls} />
        </>
      }
    />
  );
}
