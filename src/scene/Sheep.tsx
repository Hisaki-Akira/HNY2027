import { forwardRef, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react';
import { ease, legPath } from './rig';

export interface SheepHandle { render(seconds: number): void }

/** 羊毛の輪郭: 楕円周上に細かな弧を連ねる */
function fleece(cx: number, cy: number, rx: number, ry: number, n: number) {
  const at = (a: number, k = 1) => `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  let d = `M${at(0)}`;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
    d += `Q${at((a + b) / 2, 1.2)} ${at(b)}`;
  }
  return d + 'Z';
}

const LEGS = [{ x: 242, far: true }, { x: 366, far: true }, { x: 222, far: false }, { x: 346, far: false }];

export const Sheep = forwardRef<SheepHandle>(function Sheep(_, ref) {
  const root = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);
  const legs = useRef<(SVGPathElement | null)[]>([]);
  const outline = useMemo(() => fleece(290, 275, 122, 76, 24), []);

  /** 左からゆっくり歩いて中央で立ち止まる。seconds が大きいほど静止姿勢 */
  const render = (s: number) => {
    const p = Math.min(1, Math.max(0, s / 3.4));
    const out = 1 - Math.pow(1 - p, 2.2);
    const gait = 1 - ease((p - 0.75) / 0.25);
    const phase = out * 7 * Math.PI;
    root.current?.setAttribute('transform', `translate(${((1 - out) * -1050).toFixed(1)} 0)`);
    root.current?.setAttribute('visibility', s <= 0 ? 'hidden' : 'visible');
    body.current?.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(phase)) * 5 * gait).toFixed(1)})`);
    LEGS.forEach((l, i) => {
      const a = Math.sin(phase + [0, Math.PI, Math.PI, 0][i]) * 22 * gait;
      legs.current[i]?.setAttribute('d', legPath(l.x, 325, [a, a * 0.4], [38, 36], [17, 10, 11]));
    });
  };

  useImperativeHandle(ref, () => ({ render }));
  useLayoutEffect(() => render(0), []);

  return (
    <g ref={root}>
      {LEGS.map((l, i) => (
        <path key={i} ref={(el) => { legs.current[i] = el; }} className="fill-silver" opacity={l.far ? 0.5 : 1} />
      ))}
      <g ref={body}>
        <path d={outline} className="fill-paper" />
        <g fill="none" className="stroke-navy" strokeWidth="1.6" strokeLinecap="round" opacity="0.35">
          {[[215, 262], [252, 232], [300, 222], [258, 290], [308, 268], [220, 305], [352, 305], [305, 318]].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x} ${y}c4 -13 26 -13 27 1c0 10 -13 12 -16 4`} />
          ))}
        </g>
        {/* 頭部 */}
        <path className="fill-silver stroke-navy" strokeWidth="7" paintOrder="stroke"
          d="M372 205 C 383 180 424 175 444 196 C 456 210 470 232 479 248 C 486 263 474 276 459 273 C 444 270 430 258 414 254 C 392 250 368 231 372 205 Z" />
        <circle cx="430" cy="212" r="2.8" className="fill-navy" />
        <path className="stroke-gold" fill="none" strokeWidth="9" strokeLinecap="round"
          d="M409 190 C 388 168 352 184 357 215 C 362 244 402 248 408 224 C 412 207 392 199 385 211 C 381 219 389 227 395 222" />
      </g>
    </g>
  );
});
