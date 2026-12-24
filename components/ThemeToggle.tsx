'use client';

import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { THEME_KEY } from '@/lib/themeScript';

type Choice = 'system' | 'light' | 'dark';

function apply(choice: Choice) {
  const dark =
    choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

const ORDER: Choice[] = ['system', 'light', 'dark'];
const LOOK: Record<Choice, { label: string; icon: typeof Sun }> = {
  system: { label: 'same as this device', icon: Monitor },
  light: { label: 'light', icon: Sun },
  dark: { label: 'dark', icon: Moon },
};

/** One button that steps through device setting, light and dark; the choice is kept in this browser. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [choice, setChoice] = useState<Choice>('system');

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }
    setChoice(saved === 'light' || saved === 'dark' ? saved : 'system');
  }, []);

  // Follow the system setting while "system" is chosen.
  useEffect(() => {
    if (choice !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => apply('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [choice]);

  const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
  const pick = () => {
    setChoice(next);
    apply(next);
    try {
      if (next === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage unavailable: the choice lasts for this page only
    }
  };

  const Icon = LOOK[choice].icon;
  const label = `Colours: ${LOOK[choice].label}. Change to ${LOOK[next].label}`;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={pick}
      className={`flex h-11 w-11 shrink-0 items-center justify-center text-white/75 transition-colors hover:text-white ${className}`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
