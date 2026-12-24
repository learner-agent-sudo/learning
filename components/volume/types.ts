import type { ReactNode } from 'react';
import type { Step } from '@/lib/steps';

export interface VolumeTab {
  id: string;
  label: string;
  count?: string | number;
}

export interface VolumeStage {
  id: string;
  index: number;
  title: string;
  // Id of the part of the volume it belongs to.
  group: string;
  note?: string;
  blurb?: string;
  // Prefix of the element ids inside the stage, e.g. "sw-copyright".
  idBase: string;
  steps: Step[];
  // Sections on another tab that are marked as read one by one.
  extra?: Step[];
  // The first tab is the one the steps are read on.
  tabs: VolumeTab[];
  checklist: string[];
  // Its guidance references still await the independent fact-check.
  draft?: boolean;
}

export interface Group {
  id: string;
  label: string;
}

export interface TabContext {
  tab: string;
  ticks: boolean[];
  onToggle: (i: number) => void;
  onJump: (tab: string, section?: string) => void;
}

export type StepSlot = (stageId: string, stepId: string, pos: { first: boolean; last: boolean }) => ReactNode;
