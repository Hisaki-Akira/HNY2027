import { useEffect, useState } from 'react';
import { FORTUNES, LABELS, drawFortune } from '../data/fortunes';
import { safeGet, safeSet, useI18n } from '../i18n';

const read = (key: string) => { const v = safeGet(key); return v !== null && FORTUNES[+v] ? +v : null; };

export function Omikuji({ unlocked, storageKey, reduced }: { unlocked: boolean; storageKey: string; reduced: boolean }) {
  const { t, lang } = useI18n();
  const [result, setResult] = useState<number | null>(() => read(storageKey));
  const [shaking, setShaking] = useState(false);
  useEffect(() => { setResult(read(storageKey)); setShaking(false); }, [storageKey]);

  const draw = () => {
    const existing = read(storageKey); // 別タブで引いていた場合はそれを表示
    const n = existing ?? drawFortune();
    safeSet(storageKey, String(n));    // 演出中の再読み込みでも引き直せないよう先に保存
    setShaking(true);
    setTimeout(() => { setShaking(false); setResult(n); }, reduced ? 0 : 1800);
  };

  const fortune = result === null ? null : FORTUNES[result][lang];

  return (
    <section id="omikuji" className="bg-ink text-paper">
      <div className="shell grid grid-cols-1 gap-y-16 py-24 md:grid-cols-12 md:gap-x-10 md:py-40">
        <div className="md:col-span-4">
          <h2 className="font-mincho text-5xl tracking-wide md:text-6xl">{t.omikuji}</h2>
          <p className="mt-6 leading-8 text-silver">{!unlocked ? t.omikujiSealed : fortune ? t.drawn : t.omikujiLead}</p>
          {unlocked && !fortune && (
            <button className="action mt-10" onClick={draw} disabled={shaking}>{shaking ? t.drawing : t.draw}</button>
          )}
        </div>

        <div className="md:col-span-7 md:col-start-6" aria-live="polite">
          {!fortune ? (
            <svg viewBox="0 0 200 300" className="mx-auto h-72" aria-hidden="true">
              <g className={shaking && !reduced ? 'shake' : ''} fill="none" strokeWidth="1">
                <rect x="95" y="20" width="10" height="90" className={`stick fill-gold ${shaking ? 'stick-out' : ''}`} />
                <path d="M60 80 L85 70 H115 L140 80 V270 L115 282 H85 L60 270 Z" className="fill-ink stroke-silver" />
                <path d="M60 80 L85 90 H115 L140 80 M85 90 V282 M115 90 V282" className="stroke-silver" opacity=".6" />
              </g>
            </svg>
          ) : (
            <article className="reveal border-y border-gold py-12">
              <div className={lang === 'ja' ? 'flex flex-row-reverse justify-center gap-8 md:gap-14' : 'text-center'}>
                <p className={`font-mincho text-gold ${lang === 'ja' ? 'tategaki text-7xl md:text-8xl' : 'text-4xl md:text-6xl'}`}>{fortune.rank}</p>
                <p className={`font-mincho ${lang === 'ja' ? 'tategaki self-center text-xl tracking-[0.3em] md:text-2xl' : 'mt-6 text-xl italic'}`}>{fortune.verse}</p>
              </div>
              <dl className="mt-14 divide-y divide-silver/25">
                {(['work', 'people', 'health'] as const).map((k) => (
                  <div key={k} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr]">
                    <dt className="text-silver">{LABELS[lang][k]}</dt><dd className="font-mincho text-lg">{fortune[k]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
