import { useCallback, useEffect, useState } from 'react';
import { Hero } from './components/Hero';
import { Omikuji } from './components/Omikuji';
import { Resolutions } from './components/Resolutions';
import { isDemoData, resetDemoPosts } from './data/resolutions';
import { NEW_YEAR, useCountdown, useReducedMotion } from './hooks';
import { safeRemove, useI18n } from './i18n';
import type { Phase } from './scene/Stage';

const DEMO_KEY = 'hny2027:demo-omikuji';

export default function App() {
  const { t } = useI18n();
  const demo = isDemoData || new URLSearchParams(location.search).has('demo');
  const [rehearsal, setRehearsal] = useState<number | null>(null);
  const [version, setVersion] = useState(0);
  const target = rehearsal ?? NEW_YEAR;
  const time = useCountdown(target);
  const reduced = useReducedMotion();
  // 年越し後に開いた場合は、演出を挟まず新年の画面から始める
  const [phase, setPhase] = useState<Phase>(() => (Date.now() >= NEW_YEAR ? 'after' : 'before'));

  useEffect(() => {
    // time は target 変更直後に一拍古いことがあるため、時刻でも確かめる
    if (time.done && phase === 'before' && (!rehearsal || Date.now() >= rehearsal)) {
      window.scrollTo({ top: 0 });
      setPhase('transition');
    }
  }, [time.done, phase, rehearsal]);
  const onDone = useCallback(() => setPhase('after'), []);

  const run = () => { window.scrollTo({ top: 0 }); setPhase('before'); setRehearsal(Date.now() + 5000); };
  const reset = () => {
    safeRemove(DEMO_KEY);
    if (isDemoData) resetDemoPosts();
    setRehearsal(null);
    setPhase(Date.now() >= NEW_YEAR ? 'after' : 'before');
    setVersion((v) => v + 1);
  };

  return (
    <>
      <main>
        <Hero phase={phase} time={time} reduced={reduced} onDone={onDone} controls={demo && (
          <div className="flex items-center text-xs" title={t.demoNote}>
            <span className="hidden pr-4 text-silver sm:inline">{t.demo}</span>
            <button className="min-h-11 px-2 text-gold underline underline-offset-4" onClick={run}>{t.demoRun}</button>
            <button className="min-h-11 px-2 underline underline-offset-4" onClick={reset}>{t.demoReset}</button>
          </div>
        )} />
        <Resolutions version={version} />
        <Omikuji key={version} unlocked={phase === 'after'} reduced={reduced}
          storageKey={rehearsal ? DEMO_KEY : 'hny2027:omikuji'} />
      </main>
      <footer className="bg-ink text-paper">
        <div className="shell border-t border-paper/20 py-8 font-display text-sm">HappyNewYear 2027</div>
      </footer>
    </>
  );
}
