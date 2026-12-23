import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const ja = {
  untilNew: '二〇二七年まで',
  days: '日', hours: '時間', minutes: '分', seconds: '秒',
  jst: '日本標準時',
  horseLabel: '静かに立つ馬のシルエット', sheepLabel: '二〇二七年の羊のシルエット',
  welcome: '明けましておめでとうございます',
  toResolutions: '新年の抱負を記す', toOmikuji: 'おみくじを引く',
  resolutions: '抱負帖', resolutionsLead: '名を伏せて、今年のひとことを残す。',
  placeholder: '今年は、', post: '書き残す', posting: '送信中…',
  remaining: (n: number) => (n > 0 ? `この端末からはあと${n}件` : 'この端末からの投稿は2件に達しました'),
  loading: '読み込んでいます…', empty: 'まだ一件もありません。最初の抱負をどうぞ。',
  loadError: '抱負を読み込めませんでした。通信状況を確かめてください。', retry: '再読み込み',
  postError: '投稿できませんでした。文章は残っています。もう一度お試しください。', posted: '書き残しました。',
  close: '閉じる', more: 'さらに表示',
  omikuji: 'おみくじ', omikujiSealed: '元日の零時に開きます。', omikujiLead: '一台の端末につき、一度きり。',
  draw: '籤を引く', drawing: '振っています…', drawn: 'この端末の今年の籤です。',
  demo: 'デモモード', demoRun: '年越しを試す', demoReset: '最初に戻す',
  demoNote: '投稿とおみくじはこの端末内にのみ保存されます。',
};

const en: typeof ja = {
  untilNew: 'Until 2027',
  days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds',
  jst: 'Japan Standard Time',
  horseLabel: 'Silhouette of a horse standing quietly', sheepLabel: 'Silhouette of the sheep of 2027',
  welcome: 'The year of the Sheep begins',
  toResolutions: 'Write a resolution', toOmikuji: 'Draw a fortune',
  resolutions: 'Resolutions', resolutionsLead: 'Leave one line for the year, unsigned.',
  placeholder: 'This year, I will ', post: 'Leave it', posting: 'Sending…',
  remaining: (n: number) => (n > 0 ? `${n} left for this device` : 'This device has used both entries'),
  loading: 'Loading…', empty: 'Nothing yet. Write the first one.',
  loadError: 'Could not load resolutions. Check your connection.', retry: 'Try again',
  postError: 'Not sent. Your text is still here, so please try again.', posted: 'Saved.',
  close: 'Close', more: 'Show more',
  omikuji: 'Omikuji', omikujiSealed: 'Opens at midnight on New Year’s Day.', omikujiLead: 'One draw per device.',
  draw: 'Draw a lot', drawing: 'Shaking…', drawn: 'This is your lot for the year on this device.',
  demo: 'Demo mode', demoRun: 'Try midnight', demoReset: 'Reset',
  demoNote: 'Posts and fortunes stay on this device only.',
};

export type Lang = 'ja' | 'en';
const dict = { ja, en };
const Ctx = createContext({ lang: 'ja' as Lang, t: ja, setLang: (_: Lang) => {} });
export const useI18n = () => useContext(Ctx);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = safeGet('hny2027:lang');
    if (saved === 'ja' || saved === 'en') return saved;
    return navigator.language.startsWith('ja') ? 'ja' : 'en';
  });
  useEffect(() => { document.documentElement.lang = lang; safeSet('hny2027:lang', lang); }, [lang]);
  return <Ctx.Provider value={{ lang, t: dict[lang], setLang }}>{children}</Ctx.Provider>;
}

export function safeGet(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
export function safeSet(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* 保存不可の環境 */ } }
export function safeRemove(k: string) { try { localStorage.removeItem(k); } catch { /* noop */ } }
