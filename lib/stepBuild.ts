// Turns a stage's text into steps, each with a hash of its text. No browser
// parts: the home page builds its step lists with this at build time.

import type { PointSection } from '@/components/ui/Bullets';
import type { FigureData } from '@/components/ui/Figure';
import type { SectionVisualData } from '@/components/ui/SectionVisual';
import { hashText, plainText } from './text';

export interface Step {
  id: string;
  title: string;
  lede?: string;
  points: string[];
  takeaway?: string;
  figure?: FigureData;
  visual?: SectionVisualData;
  hash: string;
  // The tab it is read on, when that is not the first one.
  tab?: string;
}

/** The little a page needs to show a step's status without its text. */
export interface StepRef {
  id: string;
  title: string;
  hash: string;
  tab?: string;
}

// Same joining as makeUnit() in lib/seen.ts, so an older reading record still matches.
const textOf = (parts: (string | undefined)[]) => plainText(parts.filter(Boolean).join(' '));

function step(s: Omit<Step, 'hash'>, parts: (string | undefined)[]): Step {
  return { ...s, hash: hashText(textOf(parts)) };
}

/** The steps of a stage: the short version, the map, then one step per section. */
export function stageSteps(
  idBase: string,
  stage: { oneLiner?: string; keyPoints: string[]; conceptMap?: SectionVisualData; deepDive: PointSection[] }
): Step[] {
  const map = stage.conceptMap;
  return [
    step({ id: `${idBase}-key`, title: 'The short version', lede: stage.oneLiner, points: stage.keyPoints }, stage.keyPoints),
    ...(map
      ? [
          step(
            { id: `${idBase}-map`, title: 'How it fits together', points: [], visual: map },
            [map.centre?.label, map.centre?.note, ...map.items.flatMap((x) => [x.rel, x.label, x.value, x.note]), map.caption]
          ),
        ]
      : []),
    ...stage.deepDive.map((d, i) =>
      step(
        { id: `${idBase}-s${i + 1}`, title: d.heading, lede: d.lede, points: d.points, takeaway: d.takeaway, figure: d.figure, visual: d.visual },
        [d.heading, d.lede, ...d.points, d.takeaway]
      )
    ),
  ];
}

/** Headed sections read on another tab (Hong Kong law), each marked on its own. */
export function tabSteps(prefix: string, tab: string, sections: PointSection[]): Step[] {
  return sections.map((d, i) => ({
    ...step({ id: `${prefix}-s${i + 1}`, title: d.heading, lede: d.lede, points: d.points, takeaway: d.takeaway, figure: d.figure, visual: d.visual }, [
      d.heading,
      d.lede,
      ...d.points,
      d.takeaway,
    ]),
    tab,
  }));
}

/** The short version of another tab, marked like a section. */
export const tabStep = (id: string, tab: string, title: string, lede: string, points: string[]): Step => ({
  ...step({ id, title, lede, points }, [lede, ...points]),
  tab,
});

/** A step made of plain bullets under a heading (the M&A volume). */
export const plainStep = (id: string, title: string, points: string[]): Step => step({ id, title, points }, [title, ...points]);

export const stepRef = ({ id, title, hash, tab }: Step): StepRef => (tab ? { id, title, hash, tab } : { id, title, hash });
