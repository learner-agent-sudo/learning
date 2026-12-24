'use client';

import type { ReactNode } from 'react';
import { Landmark } from 'lucide-react';
import { swExtract, type HongKongBlock } from '@/lib/softwareIp';
import { SW_HK } from '@/lib/softwareIpOutline';
import { provisionUnitId } from '@/lib/swUnits';
import type { Step } from '@/lib/steps';
import { SectionedPoints, SectionTitle } from '../ui/Bullets';
import { DraftNotice } from '../ui/DraftNotice';
import { NoteCard } from '../ui/NoteCard';
import { ProvisionList } from '../ui/ProvisionList';

interface Props {
  stageId: string;
  idBase: string;
  hk: HongKongBlock;
  // The short version, then one per section.
  steps: Step[];
  // Questions to show above a block when "questions while reading" is on.
  askFor: (unit: string) => ReactNode;
  onMark: (stepId: string) => void;
}

/** A stage's subject under Hong Kong law: short version, sections, ordinance cards, bank notes. */
export function HongKongTab({ stageId, idBase, hk, steps, askFor, onMark }: Props) {
  return (
    <>
      {hk.review === 'draft' && (
        <div className="mb-7">
          <DraftNotice what="Hong Kong case citations and HKMA and PCPD guidance references" />
        </div>
      )}
      <SectionedPoints
        sections={steps.map((s) => ({ heading: s.title, lede: s.lede, points: s.points, takeaway: s.takeaway, figure: s.figure, visual: s.visual }))}
        steps={steps}
        before={(i) => askFor(steps[i].id)}
        onMark={onMark}
      />
      {hk.provisions.length > 0 && (
        <section id={`${idBase}-${SW_HK.provisions.key}`} className="mt-10 scroll-mt-28">
          <SectionTitle>{SW_HK.provisions.label}</SectionTitle>
          <ProvisionList
            provisions={hk.provisions}
            lookup={swExtract}
            idOf={(p) => provisionUnitId(stageId, p)}
            note="Ordinance cards include the current text from Hong Kong e-Legislation (Department of Justice), which is not a verified copy; cases and guidance are summarised in our own words."
          />
        </section>
      )}
      {hk.bankNotes.length > 0 && (
        <div className="mt-10">
          <NoteCard
            id={`${idBase}-${SW_HK.bank.key}`}
            title={SW_HK.bank.label}
            subtitle="What the HKMA, the PCPD and a Hong Kong bank's own risks add"
            icon={Landmark}
            items={hk.bankNotes}
          />
        </div>
      )}
    </>
  );
}
