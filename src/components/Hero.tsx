import type { ReactNode } from 'react';
import { useI18n } from '../i18n';
import { Stage, type Phase } from '../scene/Stage';

interface Time { days: number; hours: number; minutes: number; seconds: number }

export function Hero({ phase, time, reduced, onDone, controls }: { phase: Phase; time: Time; reduced: boolean; onDone: () => void; controls?: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const after = phase === 'after';
  const units = ['days', 'hours', 'minutes', 'seconds'] as const;

  return (
    <header className="relative flex min-h-svh flex-col overflow-hidden bg-navy text-paper">
      <div className="shell flex items-center justify-between border-b border-paper/20 py-4">
        <span className="font-display text-lg">{after ? '2027' : '2026'}</span>
        {controls}
        <div role="group" aria-label="Language" className="flex font-display text-sm">
          {(['ja', 'en'] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
              className="min-h-11 min-w-11 border-b border-transparent aria-pressed:border-gold aria-pressed:text-gold">
              {l === 'ja' ? '日' : 'EN'}
            </button>
          ))}
        </div>
      </div>

      <div className="shell relative z-10 min-h-[20rem] pt-8 md:min-h-[19rem] md:pt-12">
        {phase === 'before' && (
          <div role="timer" aria-label={`${t.untilNew} ${time.days}${t.days} ${time.hours}${t.hours} ${time.minutes}${t.minutes}`}>
            <h1 className="flex items-baseline justify-between gap-4">
              <span className="font-mincho text-lg tracking-[0.2em] md:text-2xl">{t.untilNew}</span>
              <span className="text-xs text-silver">{t.jst}</span>
            </h1>
            <dl className="mt-5 grid grid-cols-2 md:grid-cols-4" aria-hidden="true">
              {units.map((u) => (
                <div key={u} className="count-cell border-t border-paper/20 pb-2 pt-3">
                  <dd className="font-display text-[clamp(4.5rem,min(25vw,20svh),8rem)] leading-[0.95] tabular-nums md:text-[clamp(5rem,min(13vw,24svh),12rem)]">
                    {String(time[u]).padStart(2, '0')}
                  </dd>
                  <dt className="mt-1 text-sm text-silver">{t[u]}</dt>
                </div>
              ))}
            </dl>
          </div>
        )}
        {after && (
          <div className="reveal">
            <h1 className="font-display leading-[0.92]">
              <span className="block text-[clamp(2.6rem,min(11.5vw,11svh),8.5rem)]">Happy New Year</span>
              <span className="block text-right text-[clamp(6rem,min(34vw,24svh),17rem)] text-gold">2027</span>
            </h1>
            <p className="mt-2 border-t border-paper/20 pt-4 font-mincho tracking-[0.15em]">{t.welcome}</p>
          </div>
        )}
      </div>

      <div className="relative mx-auto mt-auto h-[clamp(13rem,38svh,30rem)] w-full max-w-4xl px-4">
        <Stage phase={phase} reduced={reduced} onDone={onDone} label={after ? t.sheepLabel : t.horseLabel} />
      </div>
      <div className="h-px w-full bg-gold" />
      <nav className="shell grid min-h-20 grid-cols-2 items-center">
        {after && (
          <>
            <a href="#resolutions" className="reveal flex min-h-20 items-center border-r border-paper/20 pr-3 font-mincho md:text-xl">{t.toResolutions}</a>
            <a href="#omikuji" className="reveal flex min-h-20 items-center justify-end pl-3 font-mincho md:text-xl">{t.toOmikuji}</a>
          </>
        )}
      </nav>
    </header>
  );
}
