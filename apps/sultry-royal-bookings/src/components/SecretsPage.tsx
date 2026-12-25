import { useState } from 'react';
import { Eye, EyeOff, Plus, X, Copy, KeyRound } from 'lucide-react';
import { toast } from 'sonner';

type S = { id: string; description: string; kind?: string; username: string; password: string };
const KEY = 'sr-secrets';
const load = (): S[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };

const grow = (e: React.FormEvent<HTMLTextAreaElement>) => { const t = e.currentTarget; t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; };

function Field({ label, value, onChange, placeholder, bold, hidden, extra }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; bold?: boolean; hidden?: boolean; extra?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[78px_minmax(0,1fr)_auto] items-start gap-2 py-1 border-b border-primary/15 last:border-0">
      <span className="text-[10px] uppercase tracking-wider text-primary pt-1.5">{label}</span>
      {hidden ? <span className="text-white text-sm py-1 tracking-widest">{value ? '••••••••' : <span className="text-white/40 tracking-normal">{placeholder}</span>}</span>
        : <textarea rows={1} value={value} onChange={(e) => onChange(e.target.value)} onInput={grow} ref={(t) => { if (t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; } }} placeholder={placeholder}
          className={`w-full bg-transparent outline-none resize-none text-white text-sm py-1 break-all leading-snug focus:bg-primary/10 rounded ${bold ? 'font-bold' : ''}`} />}
      <div className="flex items-center gap-2 pt-1">{extra}</div>
    </div>
  );
}

/** Password vault kept on this device only. Every field shows in full and is editable. */
export default function SecretsPage() {
  const [rows, setRows] = useState<S[]>(load);
  const [show, setShow] = useState<Record<string, boolean>>({});
  const save = (n: S[]) => { setRows(n); localStorage.setItem(KEY, JSON.stringify(n)); };
  const edit = (id: string, p: Partial<S>) => save(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const copy = (v: string) => navigator.clipboard.writeText(v).then(() => toast.success('Copied'), () => toast.error('Could not copy'));
  const copyBtn = (v: string) => v ? <button onClick={() => copy(v)} className="text-primary"><Copy className="w-4 h-4" /></button> : null;
  return (
    <div className="max-w-4xl mx-auto space-y-3">
      <p className="text-center text-[11px] text-white/60">🔒 Saved only on this phone. Tap any field to edit.</p>
      <div className="vip-table rounded-xl overflow-hidden border-2 border-primary/60 bg-black/75">
        <div className="px-4 py-3 flex items-center justify-between bg-gradient-to-b from-primary/25 to-transparent border-b-2 border-primary/60">
          <span className="flex items-center gap-2 font-serif font-black text-primary"><KeyRound className="w-5 h-5" /> Password vault</span>
          <button onClick={() => save([{ id: crypto.randomUUID(), description: '', kind: '', username: '', password: '' }, ...rows])} className="btn-gold rounded-full px-3 h-8 text-xs font-bold flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
        </div>
        {rows.length === 0 && <p className="text-center text-primary py-6 text-sm">No passwords yet — tap Add</p>}
        {rows.map((r, i) => (
          <div key={r.id} className={`flex gap-2 px-2 py-2 border-t border-primary/25 ${i % 2 ? 'bg-black/50' : 'bg-primary/10'}`}>
            <button onClick={() => save(rows.filter((x) => x.id !== r.id))} className="self-start mt-1 w-7 h-7 rounded-full border border-red-400/60 text-red-400 flex items-center justify-center flex-shrink-0" title="Delete"><X className="w-4 h-4" /></button>
            <div className="flex-1 min-w-0">
              <Field label="Description" value={r.description} onChange={(v) => edit(r.id, { description: v })} placeholder="e.g. Bank" bold />
              <Field label="Kind" value={r.kind ?? ''} onChange={(v) => edit(r.id, { kind: v })} placeholder="e.g. Email, App, Wi-Fi" />
              <Field label="Username" value={r.username} onChange={(v) => edit(r.id, { username: v })} placeholder="user" extra={copyBtn(r.username)} />
              <Field label="Password" value={r.password} hidden={!show[r.id]} onChange={(v) => edit(r.id, { password: v })} placeholder="••••"
                extra={<><button onClick={() => setShow({ ...show, [r.id]: !show[r.id] })} className="text-primary">{show[r.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>{copyBtn(r.password)}</>} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
