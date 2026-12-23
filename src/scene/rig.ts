/** 馬の骨格アニメーション。角度は鉛直下向き 0°、進行方向(右)が正。 */
export type Pose = number[];

export interface LegDef { x: number; y: number; len: number[]; width: number[]; stand: Pose; run: Pose[]; }

const STOPS = [0, 0.25, 0.45, 0.65, 0.85];

export const FRONT: Omit<LegDef, 'x' | 'stand'> & { stand: Pose } = {
  y: 248, len: [78, 58, 18], width: [38, 18, 12, 16], stand: [1, 0, 28],
  run: [[38, 34, 50], [2, 0, 25], [-32, -34, -15], [-8, -105, -125], [42, -35, -55]],
};
export const HIND: Omit<LegDef, 'x' | 'stand'> & { stand: Pose } = {
  y: 236, len: [58, 48, 56, 18], width: [58, 31, 15, 12, 16], stand: [24, -40, 3, 28],
  run: [[48, -8, 28, 48], [22, -44, 4, 28], [-14, -70, -34, -12], [2, -84, -55, -85], [46, -62, 26, 0]],
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

export function cycle(frames: Pose[], phase: number): Pose {
  const p = ((phase % 1) + 1) % 1;
  const n = STOPS.length;
  let i = n - 1;
  for (let k = 0; k < n - 1; k++) if (p >= STOPS[k] && p < STOPS[k + 1]) { i = k; break; }
  const span = (i === n - 1 ? 1 : STOPS[i + 1]) - STOPS[i];
  const t = (p - STOPS[i]) / span;
  const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((d) => frames[(i + d + n) % n]);
  // Catmull-Rom で関節の動きを滑らかにする
  return p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t +
    (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t));
}

/** 関節列を、太さが滑らかに変わる一本の塗りパスに変換する */
export function legPath(x: number, y: number, angles: Pose, len: number[], width: number[]): string {
  const pts: [number, number][] = [[x, y]];
  angles.forEach((a, i) => {
    const r = (a * Math.PI) / 180;
    const [px, py] = pts[i];
    pts.push([px + Math.sin(r) * len[i], py + Math.cos(r) * len[i]]);
  });
  const left: string[] = [], right: string[] = [];
  pts.forEach(([px, py], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d, ny = (bx - ax) / d, w = width[i] / 2;
    left.push(`${(px + nx * w).toFixed(1)} ${(py + ny * w).toFixed(1)}`);
    right.unshift(`${(px - nx * w).toFixed(1)} ${(py - ny * w).toFixed(1)}`);
  });
  return `M${left.join('L')}L${right.join('L')}Z`;
}
