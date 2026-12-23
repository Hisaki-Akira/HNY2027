import { useEffect, useState } from 'react';

export const NEW_YEAR = Date.parse('2027-01-01T00:00:00+09:00');

/** 端末の時計がずれていても合うよう、配信サーバーの Date ヘッダーで補正する */
function useClockOffset() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const sent = Date.now();
    fetch(window.location.href.split('#')[0], { method: 'HEAD', cache: 'no-store' })
      .then((r) => {
        const header = r.headers.get('date');
        if (!header) return;
        const diff = Date.parse(header) + 500 - (sent + Date.now()) / 2;
        if (Math.abs(diff) > 2000) setOffset(diff);
      })
      .catch(() => { /* 補正できなければ端末時刻を使う */ });
  }, []);
  return offset;
}

export function useCountdown(target: number) {
  const offset = useClockOffset();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const id = setInterval(update, 200);
    document.addEventListener('visibilitychange', update);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', update); };
  }, [target]);
  const left = Math.max(0, target - now - offset);
  const s = Math.ceil(left / 1000);
  return { done: left <= 0, days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

export function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)';
  const [v, setV] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setV(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return v;
}
