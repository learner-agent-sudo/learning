import type { SwStage } from './softwareIp';
import { PLACES } from './softwareIp';
import { BANK_SECTION, onboardPhaseId } from './bankingOutline';
import { essentialsSections, sectionId, tab, type OutlineTab } from './outline';
import { kitLabels } from './onboardingExport';
import { FINDER_SECTION } from './finderSections';
import { lawStage } from './lawStage';
import { tabStep, tabSteps, type Step } from './stepBuild';
import type { VolumeStage } from '@/components/volume/types';

export const SW_NOTE_CARDS = {
  eng: { key: 'engineering', label: 'The engineering angle' },
  bank: { key: 'bank', label: 'In a bank or fintech' },
  product: { key: 'product', label: 'With the product team' },
  elsewhere: { key: 'elsewhere', label: 'What differs elsewhere' },
  pitfalls: { key: 'pitfalls', label: 'Common pitfalls' },
} as const;

// The Hong Kong tab's blocks; sections are `${idBase}-hk-s1` and so on.
export const SW_HK = {
  prefix: 'hk',
  key: { key: 'hk-key', label: 'Hong Kong: the short version' },
  provisions: { key: 'hk-provisions', label: 'Hong Kong provisions' },
  bank: { key: 'hk-bank', label: 'For a Hong Kong bank' },
} as const;

export const swHkPrefix = (stageId: string) => `${swIdBase(stageId)}-${SW_HK.prefix}`;

export const swIdBase = (stageId: string) => `sw-${stageId}`;

/** The checklist tab's name, from the kit's labels. */
export const reviewTabLabel = (stage: SwStage) => stage.reviewKit?.labels?.tabLabel ?? 'Review';

/** Tabs and sections of a software IP stage, in page order. */
export function swOutline(stage: SwStage): OutlineTab[] {
  const idBase = swIdBase(stage.id);
  const S = BANK_SECTION;
  const rk = stage.reviewKit;
  const N = SW_NOTE_CARDS;
  const notes = [
    ...(stage.itAngle.length ? [{ id: `${idBase}-${N.eng.key}`, label: N.eng.label }] : []),
    ...(stage.virtualBankNotes.length ? [{ id: `${idBase}-${N.bank.key}`, label: N.bank.label }] : []),
    ...(stage.productNotes?.length ? [{ id: `${idBase}-${N.product.key}`, label: N.product.label }] : []),
    ...(stage.elsewhere?.length
      ? stage.elsewhere.map((e) => ({ id: `${idBase}-${N.elsewhere.key}-${e.place.toLowerCase()}`, label: PLACES[e.place] }))
      : []),
    ...(stage.pitfalls.length ? [{ id: `${idBase}-${N.pitfalls.key}`, label: N.pitfalls.label }] : []),
  ];
  return [
    tab('essentials', 'Essentials', essentialsSections(idBase, stage)),
    tab('provisions', 'Provisions'),
    ...(stage.hongKong
      ? [
          tab('hongkong', 'Hong Kong', [
            { id: `${idBase}-${SW_HK.key.key}`, label: SW_HK.key.label },
            ...stage.hongKong.sections.map((d, i) => ({ id: sectionId(swHkPrefix(stage.id), i), label: d.heading, mark: `§${i + 1}` })),
            ...(stage.hongKong.provisions.length ? [{ id: `${idBase}-${SW_HK.provisions.key}`, label: SW_HK.provisions.label }] : []),
            ...(stage.hongKong.bankNotes.length ? [{ id: `${idBase}-${SW_HK.bank.key}`, label: SW_HK.bank.label }] : []),
          ]),
        ]
      : []),
    ...(stage.licenceKit
      ? [
          tab('finder', 'Licence finder', [
            { id: FINDER_SECTION.pick, label: 'Pick the licence and the use' },
            { id: FINDER_SECTION.duties, label: 'What the licence asks' },
            { id: FINDER_SECTION.combine, label: 'Combining two licences' },
            { id: FINDER_SECTION.table, label: 'The pairs in the table' },
          ]),
        ]
      : []),
    ...(rk
      ? [
          tab('review', reviewTabLabel(stage), [
            { id: S.onboardProfile, label: kitLabels(rk).profileTitle },
            { id: S.onboardDocuments, label: kitLabels(rk).documentsTitle },
            ...rk.phases.map((p, i) => ({ id: onboardPhaseId(p.id), label: `${i + 1}. ${p.title}` })),
          ]),
        ]
      : []),
    tab('checklist', 'Checklist'),
    tab('notes', 'Notes', notes),
    tab('glossary', 'Glossary'),
  ];
}

/** The Hong Kong tab's blocks, each marked as read on its own. */
function hkSteps(stage: SwStage): Step[] | undefined {
  const hk = stage.hongKong;
  if (!hk) return undefined;
  return [
    tabStep(`${swIdBase(stage.id)}-${SW_HK.key.key}`, 'hongkong', SW_HK.key.label, hk.summary, hk.keyPoints),
    ...tabSteps(swHkPrefix(stage.id), 'hongkong', hk.sections),
  ];
}

export const swVolumeStage = (s: SwStage): VolumeStage =>
  lawStage(
    s,
    swIdBase(s.id),
    [
      ...(s.hongKong ? [{ id: 'hongkong', label: 'Hong Kong' }] : []),
      ...(s.licenceKit ? [{ id: 'finder', label: 'Licence finder', count: s.licenceKit.licences.length }] : []),
      ...(s.reviewKit ? [{ id: 'review', label: reviewTabLabel(s) }] : []),
    ],
    hkSteps(s)
  );
