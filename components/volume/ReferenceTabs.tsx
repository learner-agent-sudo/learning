'use client';

import type { OutlineSection } from '@/lib/outline';
import type { Provision, StatuteExtract } from '@/lib/statute';
import { Checklist } from '../ui/Checklist';
import { AbbrKey } from '../ui/AbbrKey';
import { GlossaryGrid } from '../ui/GlossaryGrid';
import { PageContents } from '../ui/PageContents';
import { ProvisionList } from '../ui/ProvisionList';
import type { LawStage } from '@/lib/lawStage';
import type { TabContext } from './types';

interface Props {
  ctx: TabContext;
  stage: LawStage;
  // Storage prefix, e.g. "hk-banking", and the volume's name for downloads.
  module: string;
  volume: string;
  lookup: (p: Provision) => StatuteExtract | undefined;
  provisionNote: string;
  idOf?: (p: Provision) => string;
  checklistId?: string;
  notes: React.ReactNode;
  // Tabs only some chapters have, by tab id.
  tools?: Partial<Record<string, () => React.ReactNode>>;
  sections: OutlineSection[];
}

/** Everything in a law chapter beside its topics. */
export function ReferenceTabs({ ctx, stage, module, volume, lookup, provisionNote, idOf, checklistId, notes, tools, sections }: Props) {
  const { tab, ticks, onToggle } = ctx;
  return (
    <>
      {tab === 'provisions' && <ProvisionList provisions={stage.provisions} lookup={lookup} idOf={idOf} note={provisionNote} />}
      {tools?.[tab]?.()}
      {tab === 'checklist' && (
        <div id={checklistId}>
          <Checklist
            items={stage.checklist}
            ticks={ticks}
            onToggle={onToggle}
            notesKey={`${module}:checklist-notes:${stage.id}`}
            title={`${volume}: ${stage.index}. ${stage.title}`}
          />
        </div>
      )}
      {tab === 'notes' && <div className="grid gap-12">{notes}</div>}
      {tab === 'glossary' && (
        <>
          <GlossaryGrid terms={stage.glossary} />
          <AbbrKey stage={stage} className="mt-6" />
        </>
      )}
      <PageContents sections={sections} />
    </>
  );
}
