import { useEffect, useRef } from 'react';
import { Horse, type HorseHandle } from './Horse';
import { Sheep, type SheepHandle } from './Sheep';

export type Phase = 'before' | 'transition' | 'after';
export const HORSE_LEAVES = 3.4;   // 馬が去りきる秒数
export const SEQUENCE_END = 6.6;

const RAYS = Array.from({ length: 31 }, (_, i) => Math.PI + (i / 30) * Math.PI);

/** 地平線の上の舞台。年越し後は初日の出が昇り、羊が現れる。 */
export function Stage({ phase, reduced, onDone, label }: { phase: Phase; reduced: boolean; onDone: () => void; label: string }) {
  const horse = useRef<HorseHandle>(null);
  const sheep = useRef<SheepHandle>(null);

  useEffect(() => {
    if (phase === 'before') { horse.current?.render(0); sheep.current?.render(0); return; }
    if (phase === 'after') { horse.current?.render(9); sheep.current?.render(9); return; }
    if (reduced) { // 動きを抑える設定では、静かな切り替えのみ
      horse.current?.render(9); sheep.current?.render(9);
      const id = setTimeout(onDone, 800);
      return () => clearTimeout(id);
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const s = (now - start) / 1000;
      horse.current?.render(s);
      sheep.current?.render(s - HORSE_LEAVES + 0.4);
      if (s < SEQUENCE_END) frame = requestAnimationFrame(tick);
      else onDone();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, reduced, onDone]);

  return (
    <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMax meet" overflow="visible" role="img" aria-label={label}
      className="h-full w-full overflow-visible" data-phase={phase}>
      <g className="sunrise stroke-gold" fill="none">
        <path d="M130 412 A 170 170 0 0 1 470 412" strokeWidth="1.2" />
        {RAYS.map((a, i) => {
          const r1 = 186, r2 = i % 2 ? 226 : 262;
          return <line key={i} strokeWidth="0.8" x1={300 + Math.cos(a) * r1} y1={412 + Math.sin(a) * r1}
            x2={300 + Math.cos(a) * r2} y2={412 + Math.sin(a) * r2} />;
        })}
      </g>
      <g transform="translate(-28 13)"><Horse ref={horse} /></g>
      <g transform="translate(-18 6)"><Sheep ref={sheep} /></g>
    </svg>
  );
}
