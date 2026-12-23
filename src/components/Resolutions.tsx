import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { MAX_LENGTH, PAGE, getStore, type Resolution } from '../data/resolutions';
import { useI18n } from '../i18n';

export function Resolutions({ version }: { version: number }) {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<Resolution[] | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [count, setCount] = useState(PAGE);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [open, setOpen] = useState<Resolution | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const store = await getStore();
      setItems(await store.list(count));
      setLeft(await store.remaining());
    } catch { setFailed(true); }
  }, [count]);
  useEffect(() => { load(); }, [load, version]);
  useEffect(() => { if (open) dialog.current?.showModal(); }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || status === 'sending') return;
    setStatus('sending');
    try {
      await (await getStore()).add(value);
      setText(''); setStatus('sent'); await load();
    } catch { setStatus('error'); }
  };

  const date = (ms: number) => new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-GB',
    { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tokyo' }).format(ms);

  return (
    <section id="resolutions" className="bg-paper text-navy">
      <div className="shell grid grid-cols-1 gap-y-14 py-24 md:grid-cols-12 md:gap-x-10 md:py-40">
        <div className="md:col-span-4">
          <h2 className="font-mincho text-5xl tracking-wide md:text-6xl">{t.resolutions}</h2>
          <p className="mt-6 max-w-xs leading-8">{t.resolutionsLead}</p>
          <form onSubmit={submit} className="mt-14">
            <textarea value={text} onChange={(e) => { setText(e.target.value); setStatus('idle'); }} maxLength={MAX_LENGTH}
              rows={3} placeholder={t.placeholder} aria-label={t.toResolutions} disabled={left === 0}
              className="w-full resize-none border-b border-navy bg-transparent pb-3 font-mincho text-xl leading-9 placeholder:text-navy/45 disabled:opacity-30" />
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="font-display text-sm tabular-nums">{text.length} / {MAX_LENGTH}</span>
              <button className="action" disabled={!text.trim() || !left || status === 'sending'}>
                {status === 'sending' ? t.posting : t.post}
              </button>
            </div>
            <p className="mt-4 min-h-12 text-sm leading-6" aria-live="polite">
              {status === 'error' ? t.postError : status === 'sent' ? t.posted : left !== null ? t.remaining(left) : ''}
            </p>
          </form>
        </div>

        <div className="md:col-span-7 md:col-start-6">
          {failed && (
            <div className="border-t border-navy py-8" role="alert">
              <p>{t.loadError}</p><button className="action mt-5" onClick={load}>{t.retry}</button>
            </div>
          )}
          {!failed && !items && <p className="border-t border-navy py-8">{t.loading}</p>}
          {items?.length === 0 && <p className="border-t border-navy py-8">{t.empty}</p>}
          {!!items?.length && (
            <ol className="border-t border-navy">
              {items.map((r, i) => (
                <li key={r.id} className="border-b border-navy/20">
                  <button onClick={() => setOpen(r)} className="group flex w-full items-baseline gap-5 py-6 text-left">
                    <span className="w-8 shrink-0 font-display text-sm tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <span className="min-w-0 flex-1 truncate font-mincho text-lg group-hover:underline group-hover:underline-offset-8 md:text-2xl">{r.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {items && items.length >= count && <button className="action mt-8" onClick={() => setCount(count + PAGE)}>{t.more}</button>}
        </div>
      </div>

      <dialog ref={dialog} onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(36rem,calc(100%-2rem))] border border-navy bg-paper p-0 text-navy backdrop:bg-ink/80">
        <div className="p-8 md:p-12">
          <p className="font-display text-sm">{open && date(open.createdAt)}</p>
          <p className="mt-8 whitespace-pre-wrap break-words font-mincho text-2xl leading-[2]">{open?.text}</p>
          <button className="action mt-12" onClick={() => dialog.current?.close()}>{t.close}</button>
        </div>
      </dialog>
    </section>
  );
}
