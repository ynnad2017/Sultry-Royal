import { useEffect, useState } from 'react';
import { Button } from '@project/components/ui/button';
import { Sparkles, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { renderVoucher, VOUCHER_DESIGNS, type VoucherInput } from '../lib/voucher';
import { shareBlob } from '../lib/card';
import { loadServices } from '../lib/menuFlyer';

export default function VoucherPage() {
  const [v, setV] = useState<VoucherInput>({ name: '', service: '', valid: '', from: '', design: localStorage.getItem('sr-voucher-design') || VOUCHER_DESIGNS[0].key });
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);
  const set = (k: keyof VoucherInput) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });
  const make = async () => {
    if (!v.name.trim()) return toast.error('Write the client name first');
    setBusy(true);
    try { const blob = await renderVoucher(v); setPreview({ url: URL.createObjectURL(blob), blob }); } catch { toast.error('Could not create the voucher'); } finally { setBusy(false); }
  };
  const cls = 'w-full h-11 rounded-lg bg-black/70 border-2 border-primary/50 px-3 text-white font-semibold outline-none focus:border-primary';
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="glass-panel rounded-xl p-4 space-y-3 bg-black/60">
        <div className="grid grid-cols-3 gap-2">
          {VOUCHER_DESIGNS.map((d) => (
            <button key={d.key} onClick={() => { setV({ ...v, design: d.key }); setPreview(null); localStorage.setItem('sr-voucher-design', d.key); }} className={`rounded-lg overflow-hidden border-[3px] ${v.design === d.key ? 'border-primary' : 'border-transparent opacity-60'}`}>
              <img src={d.url} alt={d.label} className="w-full aspect-square object-cover" />
              <p className="text-[10px] text-white py-1">{d.label}</p>
            </button>
          ))}
        </div>
        <input value={v.name} onChange={set('name')} placeholder="Name (who receives it)" className={cls} />
        <input value={v.service} onChange={set('service')} placeholder="Service" className={cls} list="voucher-services" />
        <datalist id="voucher-services">{loadServices().map((s) => <option key={s.name} value={s.name} />)}</datalist>
        <input value={v.valid} onChange={set('valid')} placeholder="Valid until (e.g. 31 March 2027)" className={cls} />
        <input value={v.from} onChange={set('from')} placeholder="From (who offers it)" className={cls} />
        <Button onClick={make} disabled={busy} className="w-full btn-gold h-11 gap-2"><Sparkles className="w-4 h-4" />{busy ? 'Creating…' : 'Preview voucher'}</Button>
      </div>
      {preview && (
        <div className="space-y-2">
          <img src={preview.url} alt="Voucher preview" className="w-full rounded-xl border-[3px] border-primary" />
          <Button onClick={() => shareBlob(preview.blob, `SR-VIP-voucher-${v.name.replace(/\W+/g, '-')}.png`, 'VIP Voucher')} className="w-full btn-gold h-11 gap-2"><Share2 className="w-4 h-4" /> Share / save voucher</Button>
        </div>
      )}
    </div>
  );
}
