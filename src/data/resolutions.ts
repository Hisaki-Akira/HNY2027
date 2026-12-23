import { safeGet, safeRemove, safeSet } from '../i18n';

export const MAX_POSTS = 2;
export const MAX_LENGTH = 140;
export const PAGE = 20;
export interface Resolution { id: string; text: string; createdAt: number }

export interface Store {
  list(count: number): Promise<Resolution[]>;
  remaining(): Promise<number>;
  add(text: string): Promise<void>;
}

const env = import.meta.env;
export const isDemoData = !env.VITE_FIREBASE_PROJECT_ID;

const KEY = 'hny2027:demo-posts';
const readLocal = (): Resolution[] => { try { return JSON.parse(safeGet(KEY) ?? '[]'); } catch { return []; } };
const SAMPLES: Resolution[] = [
  { id: 's1', text: '毎朝、十分だけ早く起きて空を見る。', createdAt: Date.parse('2026-12-20T09:00:00+09:00') },
  { id: 's2', text: 'Finish one thing before starting the next.', createdAt: Date.parse('2026-12-19T21:30:00+09:00') },
  { id: 's3', text: '会いたい人に、自分から連絡する。', createdAt: Date.parse('2026-12-18T23:10:00+09:00') },
];

const demoStore: Store = {
  async list(count) { return [...readLocal(), ...SAMPLES].slice(0, count); },
  async remaining() { return Math.max(0, MAX_POSTS - readLocal().length); },
  async add(text) {
    const mine = readLocal();
    if (mine.length >= MAX_POSTS) throw new Error('limit');
    safeSet(KEY, JSON.stringify([{ id: `me-${Date.now()}`, text, createdAt: Date.now() }, ...mine]));
  },
};
export const resetDemoPosts = () => safeRemove(KEY);

/**
 * 投稿上限はルール側で強制する: ドキュメントIDは「匿名認証UID_1」か「_2」のみ作成でき、
 * 更新と削除はできない (firestore.rules)。
 */
async function firebaseStore(): Promise<Store> {
  const [{ initializeApp }, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID,
  });
  const db = fs.getFirestore(app);
  const col = 'resolutions2027';
  const uid = async () => {
    const a = auth.getAuth(app);
    await a.authStateReady();
    return (a.currentUser ?? (await auth.signInAnonymously(a)).user).uid;
  };
  const freeSlots = async () => {
    const id = await uid();
    const snaps = await Promise.all([1, 2].map((n) => fs.getDocFromServer(fs.doc(db, col, `${id}_${n}`))));
    return snaps.filter((s) => !s.exists()).map((s) => s.ref);
  };
  return {
    async list(count) {
      const snap = await fs.getDocsFromServer(fs.query(fs.collection(db, col), fs.orderBy('createdAt', 'desc'), fs.limit(count)));
      return snap.docs.map((d) => ({ id: d.id, text: String(d.data().text), createdAt: d.data().createdAt?.toMillis() ?? Date.now() }));
    },
    async remaining() { return (await freeSlots()).length; },
    async add(text) {
      const [slot] = await freeSlots();
      if (!slot) throw new Error('limit');
      await fs.setDoc(slot, { text, createdAt: fs.serverTimestamp() });
    },
  };
}

let cached: Promise<Store> | null = null;
export function getStore(): Promise<Store> {
  if (isDemoData) return Promise.resolve(demoStore);
  return (cached ??= firebaseStore().catch((e) => { cached = null; throw e; }));
}
