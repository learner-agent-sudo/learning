import { STAGES } from '@/lib/workflow';
import { BANKING_STAGES } from '@/lib/banking';
import { SECURITIES_STAGES } from '@/lib/securities';
import { INSURANCE_STAGES } from '@/lib/insurance';
import { CA_STAGES } from '@/lib/caBanking';
import { SW_STAGES } from '@/lib/softwareIp';
import { COURSE_FIELDS, COURSES, type CourseId } from '@/lib/courses';
import desk from '@/data/software-ip/desk.json';
import { stepRef } from '@/lib/stepBuild';
import { bankingVolumeStage } from '@/lib/bankingOutline';
import { caVolumeStage } from '@/lib/caBankingOutline';
import { insuranceVolumeStage } from '@/lib/insuranceOutline';
import { mnaVolumeStage } from '@/lib/mnaOutline';
import { securitiesVolumeStage } from '@/lib/securitiesOutline';
import { swVolumeStage } from '@/lib/softwareIpOutline';
import { Home, type HomeField, type HomeLink, type HomeStage } from '@/components/hub/Home';
import { FRAME } from '@/components/ui/Masthead';
import type { VolumeStage } from '@/components/volume/types';

const CHAPTERS: Record<CourseId, VolumeStage[]> = {
  hkBanking: BANKING_STAGES.map(bankingVolumeStage),
  hkSecurities: SECURITIES_STAGES.map(securitiesVolumeStage),
  hkInsurance: INSURANCE_STAGES.map(insuranceVolumeStage),
  caBanking: CA_STAGES.map(caVolumeStage),
  mna: STAGES.map(mnaVolumeStage),
  softwareIp: SW_STAGES.map(swVolumeStage),
};

// Titles and text hashes only, so the home page does not carry the courses' text.
const compact = ({ id, index, title, steps, extra }: VolumeStage): HomeStage => ({
  id,
  index,
  title,
  steps: steps.map(stepRef),
  ...(extra ? { extra: extra.map(stepRef) } : {}),
});

const FIELDS: HomeField[] = COURSE_FIELDS.map((f) => ({
  title: f.title,
  courses: f.courses.map((id) => ({ ...COURSES[id], stages: CHAPTERS[id].map(compact) })),
}));

const PRACTICE: HomeLink[] = [
  {
    title: 'DataGuard',
    covers: 'GDPR cases from real enforcement decisions',
    size: '20 cases',
    href: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/privacy/dataguard/index.html`,
    plain: true,
  },
  {
    title: 'The Desk',
    covers: 'Interview questions on software IP',
    size: `${desk.questions.length} questions`,
    href: '/software-ip/desk/',
  },
];

export default function HomePage() {
  return (
    <>
      <Home fields={FIELDS} practice={PRACTICE} />
      <footer className="border-t border-line">
        <p className={`${FRAME} py-6 text-[15px] leading-normal text-muted`}>
          For study only, not legal advice. Your reading progress is kept in this browser.
        </p>
      </footer>
    </>
  );
}
