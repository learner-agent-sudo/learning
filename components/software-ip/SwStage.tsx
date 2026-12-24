'use client';

import { useEffect, useMemo, useState } from 'react';
import { Cpu, Globe2, Landmark, TriangleAlert, Users } from 'lucide-react';
import { PLACES, SW_STRENGTH_TITLES, swExtract, USC17_ANATOMY, type SwStage as Stage } from '@/lib/softwareIp';
import { SW_NOTE_CARDS as NOTE_CARDS, swIdBase, swOutline } from '@/lib/softwareIpOutline';
import { loadSettings, markSeen, SEEN_EVENT } from '@/lib/seen';
import { checklistUnitId, headUnitId, provisionUnitId, SW_MODULE, SW_UNIT_BY_ID, swUnits } from '@/lib/swUnits';
import { DESK_QUESTIONS } from '@/lib/desk';
import { ReadingAsk } from '../desk/ReadingAsk';
import { SeenTracker } from '../ui/SeenTracker';
import { RichText } from '../RichText';
import { ActAnatomy } from '../ui/ActAnatomy';
import { AbbrKey } from '../ui/AbbrKey';
import { DraftNotice } from '../ui/DraftNotice';
import { NoteCard, NoteHead } from '../ui/NoteCard';
import { Points } from '../volume/Points';
import { OnboardingKit } from '../banking/OnboardingKit';
import { BankingModuleProvider } from '../banking/ModuleContext';
import { StatuteLookupProvider } from '../banking/Sources';
import { ReferenceTabs } from '../volume/ReferenceTabs';
import type { TabContext, VolumeStage } from '../volume/types';
import { HongKongTab } from './HongKongTab';
import { LicenceFinder } from './LicenceFinder';

// The shared tools keep their state under this volume's prefix and explain
// legal force in US terms.
const MODULE = { storage: 'software-ip', strengthTitles: SW_STRENGTH_TITLES };
const DESK_HREF = '/software-ip/desk/';

/** A step marked as read counts on the Desk too. */
export function markForDesk(stageId: string, stepId: string) {
  const ids = stepId === `${swIdBase(stageId)}-key` ? [stepId, headUnitId(stageId)] : [stepId];
  markSeen(SW_MODULE, ids.map((id) => SW_UNIT_BY_ID[id]).filter(Boolean));
}

/** "Questions while reading" (off unless the reader turns it on on the Desk). */
function useReadingQuestions(stageId: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(loadSettings(SW_MODULE).reading);
    read();
    window.addEventListener(SEEN_EVENT, read);
    return () => window.removeEventListener(SEEN_EVENT, read);
  }, []);
  return useMemo(
    () => (on ? DESK_QUESTIONS.filter((q) => q.stage === stageId && q.primes && q.colleague) : []),
    [on, stageId]
  );
}

function useAsks(stageId: string) {
  const asks = useReadingQuestions(stageId);
  return (unit: string) => asks.filter((q) => q.primes === unit).map((q) => <ReadingAsk key={q.id} q={q} deskHref={DESK_HREF} />);
}

/** Notes what has been on screen, for the Desk. */
function DeskTracker({ stage }: { stage: Stage }) {
  const units = useMemo(() => swUnits(stage), [stage]);
  return <SeenTracker module={SW_MODULE} units={units} />;
}

export function SwBefore({ stage, stepId, first }: { stage: Stage; stepId: string; first: boolean }) {
  const askFor = useAsks(stage.id);
  return (
    <>
      <DeskTracker stage={stage} />
      {first && stage.review === 'draft' && <DraftNotice what="case citations, agency guidance" />}
      {askFor(stepId)}
    </>
  );
}

export function SwAfter({ stage, first, last }: { stage: Stage; first: boolean; last: boolean }) {
  return (
    <>
      {first && <AbbrKey stage={stage} />}
      {last && stage.id === 'copyright' && <ActAnatomy anatomy={USC17_ANATOMY} name="Title 17 (as cited here)" />}
    </>
  );
}

/** "the EU, the UK and Canada": the places a stage's notes cover, in order. */
function placeList(names: string[]): string {
  const short = names.map((n) => (n === 'European Union' ? 'the EU' : n === 'United Kingdom' ? 'the UK' : n));
  return short.length > 1 ? `${short.slice(0, -1).join(', ')} and ${short[short.length - 1]}` : short[0] ?? '';
}

/** What differs in the EU, the UK and Canada (Hong Kong has its own tab), one block per place. */
function Elsewhere({ stage, idBase }: { stage: Stage; idBase: string }) {
  if (!stage.elsewhere?.length) return null;
  return (
    <section>
      <NoteHead
        icon={Globe2}
        title={NOTE_CARDS.elsewhere.label}
        subtitle={`Where ${placeList(stage.elsewhere.map((e) => PLACES[e.place]))} part from US law`}
      />
      {stage.elsewhere.map((e) => (
        <div key={e.place} id={`${idBase}-${NOTE_CARDS.elsewhere.key}-${e.place.toLowerCase()}`} className="mt-5">
          <h4 className="mb-2 text-[17px] font-semibold text-phase">{PLACES[e.place]}</h4>
          <Points points={e.points} />
        </div>
      ))}
    </section>
  );
}

export function SwTabs({ stage, volumeStage, ctx }: { stage: Stage; volumeStage: VolumeStage; ctx: TabContext }) {
  const idBase = swIdBase(stage.id);
  const askFor = useAsks(stage.id);
  const N = NOTE_CARDS;
  return (
    <BankingModuleProvider value={MODULE}>
      <StatuteLookupProvider value={swExtract}>
        <DeskTracker stage={stage} />
        <ReferenceTabs
          ctx={ctx}
          stage={stage}
          module="software-ip"
          volume="Open source & software IP"
          lookup={swExtract}
          idOf={(p) => provisionUnitId(stage.id, p)}
          checklistId={checklistUnitId(stage.id)}
          provisionNote="Statute cards include the text of the U.S. Code (GovInfo's annual edition) or the state code; licence cards include the licence text from the SPDX License List. Agency guidance and cases are summarised in our own words, with a link where there is one."
          sections={swOutline(stage).find((t) => t.id === ctx.tab)?.sections ?? []}
          tools={{
            hongkong: () =>
              stage.hongKong && (
                <HongKongTab
                  stageId={stage.id}
                  idBase={idBase}
                  hk={stage.hongKong}
                  steps={volumeStage.extra ?? []}
                  askFor={askFor}
                  onMark={(id) => markForDesk(stage.id, id)}
                />
              ),
            finder: () => stage.licenceKit && <LicenceFinder kit={stage.licenceKit} />,
            review: () => stage.reviewKit && <OnboardingKit kit={stage.reviewKit} terms={[]} onGo={ctx.onJump} />,
          }}
          notes={
            <>
              <NoteCard id={`${idBase}-${N.eng.key}`} title={N.eng.label} subtitle="Where the law meets repositories, pipelines and app stores" icon={Cpu} items={stage.itAngle} />
              <NoteCard id={`${idBase}-${N.bank.key}`} title={N.bank.label} subtitle="What the bank regulators and a bank's own risks add" icon={Landmark} items={stage.virtualBankNotes} />
              <NoteCard
                id={`${idBase}-${N.product.key}`}
                title={N.product.label}
                subtitle="What to ask and tell product managers, designers and marketing"
                icon={Users}
                items={stage.productNotes ?? []}
              />
              <Elsewhere stage={stage} idBase={idBase} />
              <NoteCard id={`${idBase}-${N.pitfalls.key}`} title={N.pitfalls.label} subtitle="Where banks and their counsel get caught" icon={TriangleAlert} items={stage.pitfalls} />
            </>
          }
        />
      </StatuteLookupProvider>
    </BankingModuleProvider>
  );
}
