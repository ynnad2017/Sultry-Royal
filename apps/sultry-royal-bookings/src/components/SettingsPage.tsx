import { useState } from 'react';
import { Switch } from '@project/components/ui/switch';
import { Button } from '@project/components/ui/button';
import { toast } from 'sonner';
import { getSettings, saveSettings, Settings } from '../lib/services';
import { CARD_THEMES } from '../lib/card';
import { COLOR_SCHEMES, applyColors } from '../lib/colors';

export default function SettingsPage() {
  const [s, setS] = useState<Settings>(getSettings);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));
  const cls = 'w-full h-11 rounded-lg bg-black/70 border-2 border-primary/50 px-3 text-white font-semibold outline-none focus:border-primary';
  const Toggle = ({ k, label }: { k: 'showWeather' | 'showMalik' | 'showRevenue'; label: string }) => (
    <label className="flex items-center justify-between py-2 border-b border-primary/20 text-white font-semibold text-sm">{label}<Switch checked={s[k]} onCheckedChange={(v) => set(k, v)} /></label>
  );
  return (
    <div className="max-w-xl space-y-4">
      <div className="glass-panel rounded-xl p-4 bg-black/60 space-y-3">
        <p className="text-xs uppercase tracking-widest text-primary font-bold">Business details</p>
        <label className="block text-sm text-white/80">Usual address (on confirmation cards)<input value={s.address} onChange={(e) => set('address', e.target.value)} className={cls + ' mt-1'} /></label>
        <label className="block text-sm text-white/80">Practitioner name<input value={s.practitioner} onChange={(e) => set('practitioner', e.target.value)} className={cls + ' mt-1'} /></label>
        <label className="block text-sm text-white/80">My WhatsApp number (flyers & sending to myself)<input value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} type="tel" className={cls + ' mt-1'} /></label>
      </div>
      <div className="glass-panel rounded-xl p-4 bg-black/60 space-y-2">
        <p className="text-xs uppercase tracking-widest text-primary font-bold">Default confirmation card</p>
        <div className="grid grid-cols-4 gap-2">
          {CARD_THEMES.map((t) => (
            <button key={t.key} onClick={() => set('theme', t.key)} className={`rounded-md overflow-hidden border-[3px] ${s.theme === t.key ? 'border-primary' : 'border-transparent opacity-60'}`}>
              <img src={t.url} alt={t.label} className="w-full aspect-[2/3] object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div className="glass-panel rounded-xl p-4 bg-black/60 space-y-2">
        <p className="text-xs uppercase tracking-widest text-primary font-bold">App colours</p>
        <div className="flex flex-wrap gap-2">
          {COLOR_SCHEMES.map((c) => (
            <button key={c.key} title={c.label} onClick={() => { set('colors', c.key); applyColors(c.key); }}
              className={`w-9 h-9 rounded-md border-2 ${s.colors === c.key ? 'border-white scale-110' : 'border-white/20'} transition-transform`} style={{ background: c.swatch }} />
          ))}
        </div>
        <p className="text-xs text-primary font-semibold">{COLOR_SCHEMES.find((c) => c.key === s.colors)?.label ?? COLOR_SCHEMES[0].label}</p>
        <p className="text-[11px] text-white/60">Changes every page. Tap Save settings to keep it.</p>
      </div>
      <div className="glass-panel rounded-xl p-4 bg-black/60">
        <p className="text-xs uppercase tracking-widest text-primary font-bold mb-1">Display</p>
        <Toggle k="showMalik" label="Falling MALIK name" />
        <Toggle k="showWeather" label="Weather in header" />
      </div>
      <Button className="w-full btn-gold h-11" onClick={() => { saveSettings(s); toast.success('Settings saved'); }}>Save settings</Button>
    </div>
  );
}
