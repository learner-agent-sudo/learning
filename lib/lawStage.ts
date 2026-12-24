// The one shape the reader uses for a law volume's stage. No browser parts and
// no volume data, so each page carries only its own volume.

import type { Provision } from './statute';
import { stageSteps, type Step } from './stepBuild';
import type { PointSection } from '@/components/ui/Bullets';
import type { SectionVisualData } from '@/components/ui/SectionVisual';
import type { VolumeStage, VolumeTab } from '@/components/volume/types';

export interface LawStage {
  id: string;
  index: number;
  title: string;
  phase: string;
  oneLiner: string;
  keyPoints: string[];
  conceptMap?: SectionVisualData;
  deepDive: PointSection[];
  provisions: Provision[];
  checklist: string[];
  glossary: { term: string; definition: string }[];
  review?: string;
}

/** The common shape of a law volume's stage: its steps, then Law, any tools, Checklist, Notes and Terms. */
export function lawStage(s: LawStage, idBase: string, tools: VolumeTab[] = [], extra?: Step[]): VolumeStage {
  return {
    id: s.id,
    index: s.index,
    title: s.title,
    group: s.phase,
    blurb: s.oneLiner,
    idBase,
    steps: stageSteps(idBase, s),
    extra,
    tabs: [
      { id: 'essentials', label: 'Topics' },
      { id: 'provisions', label: 'Law', count: s.provisions.length },
      ...tools,
      { id: 'checklist', label: 'Checklist', count: s.checklist.length },
      { id: 'notes', label: 'Notes' },
      { id: 'glossary', label: 'Terms' },
    ],
    checklist: s.checklist,
    draft: s.review === 'draft',
  };
}
