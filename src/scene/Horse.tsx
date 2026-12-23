import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { FRONT, HIND, clamp, cycle, ease, legPath, lerp } from './rig';

export interface HorseHandle { render(seconds: number): void }

/** 走り出しまでの振り付け: 顔を上げる → 前脚で踏み切る → 襲歩で右へ去る */
const LEGS = [
  { def: HIND, x: 232, offset: 0.14, far: true },
  { def: FRONT, x: 394, offset: 0.64, far: true },
  { def: HIND, x: 208, offset: 0.0, far: false },
  { def: FRONT, x: 372, offset: 0.5, far: false },
];

export const Horse = forwardRef<HorseHandle>(function Horse(_, ref) {
  const root = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);
  const neck = useRef<SVGGElement>(null);
  const tail = useRef<SVGPathElement>(null);
  const mane = useRef<SVGPathElement>(null);
  const legs = useRef<(SVGPathElement | null)[]>([]);

  const render = (s: number) => {
    const alert = ease(s / 0.7);            // 顔を上げる
    const rear = Math.sin(clamp((s - 0.6) / 0.8) * Math.PI); // 身を起こす
    const run = ease((s - 1.15) / 0.55);    // 襲歩へ移行
    const t = Math.max(0, s - 1.15);
    const phase = t * 1.9;
    const travel = 260 * t * t + 120 * t;
    const wave = Math.sin(phase * Math.PI * 2);
    const bob = run * (-16 - 13 * wave);
    const pitch = run * 4.5 * Math.cos(phase * Math.PI * 2) - rear * 13;
    root.current?.setAttribute('transform', `translate(${travel.toFixed(1)} 0)`);
    body.current?.setAttribute('transform', `translate(0 ${bob.toFixed(1)}) rotate(${pitch.toFixed(2)} 230 260)`);
    const neckA = lerp(lerp(7, -9, alert), 21 + 5 * wave, run);
    neck.current?.setAttribute('transform', `rotate(${neckA.toFixed(2)} 372 236)`);

    LEGS.forEach((l, i) => {
      const gallop = cycle(l.def.run, phase - l.offset);
      let pose = l.def.stand.map((a, j) => lerp(a, gallop[j], run));
      if (l.def === FRONT && rear > 0) {
        const tuck = l.far ? [30, -55, -70] : [46, -68, -85];
        pose = pose.map((a, j) => lerp(a, tuck[j], rear * (1 - run)));
      }
      legs.current[i]?.setAttribute('d', legPath(l.x, l.def.y, pose, l.def.len, l.def.width));
    });

    // 尾とたてがみは速度に応じて後ろへ流れる
    const f = run, w = Math.sin(phase * Math.PI * 2 - 1) * 16 * f;
    tail.current?.setAttribute('d',
      `M192 214 C ${lerp(150, 140, f)} ${lerp(212, 188, f)} ${lerp(158, 100, f)} ${lerp(285, 215 + w, f)} ${lerp(138, 40, f)} ${lerp(372, 232 - w, f)} ` +
      `C ${lerp(172, 98, f)} ${lerp(345, 248 + w, f)} ${lerp(183, 140, f)} ${lerp(268, 232, f)} 205 240 Z`);
    mane.current?.setAttribute('d',
      `M443 108 C 424 108 ${lerp(408, 402, f)} ${lerp(130, 118, f)} ${lerp(392, 362, f)} ${lerp(176, 158 + w * 0.5, f)} ` +
      `C ${lerp(382, 368, f)} ${lerp(194, 182, f)} 362 202 340 204 C 374 184 394 150 414 126 C 424 113 434 106 443 108 Z`);
  };

  useImperativeHandle(ref, () => ({ render }));
  useLayoutEffect(() => render(0), []);

  const leg = (i: number) => <path ref={(el) => { legs.current[i] = el; }} opacity={LEGS[i].far ? 0.55 : 1} />;

  return (
    <g ref={root} className="text-silver" fill="currentColor">
      <g ref={body}>
        {leg(0)}{leg(1)}
        <path ref={tail} />
        <path d="M188 228 C 189 205 214 195 240 200 C 268 207 296 216 325 208 C 345 200 358 188 374 190 C 402 197 424 224 420 254 C 416 283 398 298 370 299 C 340 297 320 310 288 305 C 262 300 250 284 230 284 C 204 292 186 262 188 228 Z" />
        {leg(2)}{leg(3)}
        <g ref={neck}>
          <path d="M342 204 C 381 186 402 146 425 119 C 431 111 437 108 442 106 L 446 80 L 456 101 L 463 85 L 465 108 C 478 118 490 138 505 160 L 521 181 C 527 190 521 200 510 199 C 500 199 493 194 487 187 C 476 176 463 172 451 166 C 438 171 432 185 430 204 C 428 233 424 258 405 280 C 385 290 350 262 342 204 Z" />
          <path ref={mane} />
        </g>
      </g>
    </g>
  );
});
