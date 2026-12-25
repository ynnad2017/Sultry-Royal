import { useEffect, useState } from 'react';
import VoucherPage from './VoucherPage';
import { FreePassEditor } from './FreeSessionDialog';
import { Button } from '@project/components/ui/button';
import { Eye, Share2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { shareBlob } from '../lib/card';
import { renderServiceMenu, MENU_DESIGNS, loadServices, saveServices, DEFAULT_SERVICES, MenuService } from '../lib/menuFlyer';

const cls = 'w-full h-10 rounded-lg bg-black/70 border-2 border-primary/50 px-3 text-white font-semibold outline-none focus:border-primary';

/** Service menu: choose a design, edit names / prices / descriptions, preview, then save or send. */
export default function FlyerPage() {
  const [tab, setTab] = useState<'menu' | 'voucher' | 'free'>('menu');
  return (
    <div className="max-w-2xl space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {(['menu', 'voucher', 'free'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`h-11 rounded-full text-xs sm:text-sm font-bold border-2 ${tab === t ? 'btn-gold border-primary' : 'border-primary/40 text-primary bg-black/60'}`}>{t === 'menu' ? 'Service Menu' : t === 'voucher' ? 'VIP Voucher' : 'Free Session'}</button>
        ))}
      </div>
      {tab === 'menu' ? <ServiceMenu /> : tab === 'voucher' ? <VoucherPage /> : <div className="glass-panel rounded-xl p-4 bg-black/60"><FreePassEditor /></div>}
    </div>
  );
}

function ServiceMenu() {
  const [design, setDesign] = useState(() => localStorage.getItem('sr-menu-design') || MENU_DESIGNS[0].key);
  const [services, setServices] = useState<MenuService[]>(loadServices);
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const isList = MENU_DESIGNS.find((d) => d.key === design)?.layout.kind === 'list';

  useEffect(() => { setPreview(null); }, [design, services]);
  const edit = (i: number, k: keyof MenuService, v: string) => { const next = services.map((s, j) => (j === i ? { ...s, [k]: v } : s)); setServices(next); saveServices(next); };
  const pick = (k: string) => { setDesign(k); localStorage.setItem('sr-menu-design', k); };
  const make = async () => {
    setBusy(true);
    try { const blob = await renderServiceMenu(design, services); setPreview({ url: URL.createObjectURL(blob), blob }); }
    catch { toast.error('Could not create the menu'); } finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="glass-panel rounded-xl p-4 space-y-3 bg-black/60">
        <p className="font-serif font-bold text-primary text-center uppercase tracking-widest text-sm">Royal service menu</p>
        <div className="grid grid-cols-2 gap-2 max-w-[200px] mx-auto">
          {MENU_DESIGNS.map((d) => (
            <button key={d.key} onClick={() => pick(d.key)} className={`rounded-lg overflow-hidden border-[3px] ${design === d.key ? 'border-primary' : 'border-transparent opacity-60'}`}>
              <img src={d.url} alt={d.label} className="w-full aspect-[3/4] object-cover object-top" />
              <p className="text-[10px] text-white py-1 truncate">{d.label}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="glass-panel rounded-xl p-4 space-y-3 bg-black/60">
        <div className="flex items-center justify-between">
          <p className="font-serif font-bold text-primary uppercase tracking-widest text-sm">2 · Services & prices</p>
          <button onClick={() => { setServices(DEFAULT_SERVICES); saveServices(DEFAULT_SERVICES); }} className="text-xs text-white/70 flex items-center gap-1"><RotateCcw className="w-3 h-3" /> Reset</button>
        </div>
        {services.map((s, i) => (
          <div key={i} className="rounded-lg border border-primary/30 p-2 space-y-2">
            <div className="grid grid-cols-[1fr_80px] gap-2">
              <input value={s.name} onChange={(e) => edit(i, 'name', e.target.value)} placeholder="Service name" className={cls} />
              <input value={s.price} onChange={(e) => edit(i, 'price', e.target.value)} inputMode="decimal" placeholder="€" className={cls} />
            </div>
            {!isList && <textarea value={s.text} onChange={(e) => edit(i, 'text', e.target.value)} rows={2} placeholder="Short description" className={cls + ' h-auto py-2 text-sm'} />}
          </div>
        ))}
        <Button onClick={make} disabled={busy} className="w-full btn-gold h-11 gap-2"><Eye className="w-4 h-4" />{busy ? 'Creating…' : 'Preview menu'}</Button>
      </div>
      {preview && (
        <div className="space-y-2">
          <img src={preview.url} alt="Menu preview" className="w-full rounded-xl border-[3px] border-primary" />
          <Button onClick={() => shareBlob(preview.blob, `SR-menu-${design}.jpg`, 'Sultry Royal menu')} className="w-full btn-gold h-11 gap-2"><Share2 className="w-4 h-4" /> Save / send menu</Button>
        </div>
      )}
    </div>
  );
}
