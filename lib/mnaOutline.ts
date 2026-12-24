import type { Stage } from './workflow';
import { tab, type OutlineTab } from './outline';
import { plainStep } from './stepBuild';
import type { VolumeStage } from '@/components/volume/types';

export const mnaIdBase = (stageId: string) => `mna-${stageId}`;

/** Tabs and sections of a deal stage, in page order. */
export function mnaOutline(stage: Stage): OutlineTab[] {
  const idBase = mnaIdBase(stage.id);
  const cuad = stage.clauses.some((c) => c.provenance === 'cuad');
  const apa = stage.clauses.some((c) => c.provenance === 'hand-authored');
  return [
    tab('essentials', 'Essentials', [
      { id: `${idBase}-plain`, label: 'In plain terms' },
      { id: `${idBase}-practice`, label: "Practitioner's view" },
      ...(stage.clauses.length ? [{ id: `${idBase}-know`, label: 'Clauses to know at this stage' }] : []),
    ]),
    tab('documents', 'Documents'),
    tab('clauses', 'Clauses', [
      ...(cuad ? [{ id: `${idBase}-cuad`, label: 'From real contracts (CUAD)' }] : []),
      ...(apa ? [{ id: `${idBase}-apa`, label: 'APA-specific drafting' }] : []),
    ]),
    tab('glossary', 'Glossary'),
  ];
}

const DEAL_NOTES: Record<string, string> = {
  'pre-process': 'Internal, before the deal',
  branch: 'Structure decided here',
};

export const mnaVolumeStage = (s: Stage): VolumeStage => {
  const idBase = mnaIdBase(s.id);
  return {
    id: s.id,
    index: s.index,
    title: s.title,
    group: s.index <= 3 ? 'pre' : s.index <= 6 ? 'active' : 'post',
    note: DEAL_NOTES[s.kind],
    idBase,
    steps: [
      plainStep(`${idBase}-plain`, 'In plain terms', s.description.beginner),
      plainStep(`${idBase}-practice`, "The practitioner's view", s.description.practitioner),
    ],
    tabs: [
      { id: 'essentials', label: 'Topics' },
      { id: 'documents', label: 'Documents', count: s.documents.length },
      { id: 'clauses', label: 'Clauses', count: s.clauses.length },
      { id: 'glossary', label: 'Terms' },
    ],
    checklist: [],
  };
};
