import { STAGES } from '@/lib/workflow';
import { BANKING_STAGES } from '@/lib/banking';
import { SECURITIES_STAGES } from '@/lib/securities';
import { INSURANCE_STAGES } from '@/lib/insurance';
import { CA_STAGES } from '@/lib/caBanking';
import { SW_STAGES } from '@/lib/softwareIp';
import { stepRef } from '@/lib/stepBuild';
import { TONES, toneVars } from '@/lib/theme';
import { bankingVolumeStage } from '@/lib/bankingOutline';
import { caVolumeStage } from '@/lib/caBankingOutline';
import { insuranceVolumeStage } from '@/lib/insuranceOutline';
import { mnaVolumeStage } from '@/lib/mnaOutline';
import { securitiesVolumeStage } from '@/lib/securitiesOutline';
import { swVolumeStage } from '@/lib/softwareIpOutline';
import { Home, type HomeStage, type HomeVolume } from '@/components/hub/Home';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { VolumeStage } from '@/components/volume/types';

// Titles and text hashes only, so the home page does not carry the volumes' text.
const compact = ({ id, index, title, steps, extra }: VolumeStage): HomeStage => ({
  id,
  index,
  title,
  steps: steps.map(stepRef),
  ...(extra ? { extra: extra.map(stepRef) } : {}),
});

const VOLUMES: HomeVolume[] = [
  { module: 'software-ip', title: 'Open source and software IP', name: 'Software IP', href: '/software-ip/', tone: TONES.amber, stages: SW_STAGES.map(swVolumeStage).map(compact) },
  { module: 'hk-banking', title: 'HK banking regulation', name: 'HK banking', href: '/hk-banking/', tone: TONES.forest, stages: BANKING_STAGES.map(bankingVolumeStage).map(compact) },
  { module: 'hk-securities', title: 'HK securities regulation', name: 'HK securities', href: '/hk-securities/', tone: TONES.plum, stages: SECURITIES_STAGES.map(securitiesVolumeStage).map(compact) },
  { module: 'hk-insurance', title: 'HK insurance regulation', name: 'HK insurance', href: '/hk-insurance/', tone: TONES.bronze, stages: INSURANCE_STAGES.map(insuranceVolumeStage).map(compact) },
  { module: 'ca-banking', title: 'Canadian banking regulation', name: 'Canadian banking', href: '/ca-banking/', tone: TONES.brick, stages: CA_STAGES.map(caVolumeStage).map(compact) },
  { module: 'mna', title: 'M&A', name: 'M&A', href: '/mna/', tone: TONES.navy, stages: STAGES.map(mnaVolumeStage).map(compact) },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[70rem] px-5 pb-12 lg:px-10">
      <div className="flex items-center justify-between py-4 lg:py-7">
        <p className="text-[20px] font-bold tracking-[-0.01em]">Learning</p>
        <ThemeToggle />
      </div>
      <Home volumes={VOLUMES} />
      <section className="mt-8 flex flex-col gap-2.5 lg:max-w-[calc(50%-1.5rem)]">
        <h2 className="text-[18px] font-bold">Practice</h2>
        <ul className="divide-y divide-line rounded-2xl bg-panel px-4 py-1">
          <li>
            {/* A standalone page under /public needs a plain link, not client routing. */}
            <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/privacy/dataguard/index.html`} className="group flex flex-col gap-0.5 py-3.5" style={toneVars('--phase', TONES.teal)}>
              <span className="text-[17px] font-semibold text-phase group-hover:underline">DataGuard</span>
              <span className="text-[15px] text-muted">Decide 20 GDPR cases drawn from real enforcement decisions</span>
            </a>
          </li>
        </ul>
      </section>
      <footer className="mt-10 border-t border-line pt-5 text-[14px] text-muted">
        Personal study site. Educational only, not legal advice. Your progress is kept in this browser only.
      </footer>
    </main>
  );
}
