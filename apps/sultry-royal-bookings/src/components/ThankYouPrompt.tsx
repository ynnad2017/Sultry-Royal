import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Heart, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { renderThankYouCard, ThankYouStyle, THANK_YOU_STYLES } from '../lib/thankyou';
import { shareBlob } from '../lib/card';
import { firstName } from '../lib/services';

/** Listens for "sr-completed"/"sr-thankyou": pick a design, preview the gratitude card, then send or save. */
export default function ThankYouPrompt() {
  const [b, setB] = useState<Record<string, any> | null>(null);
  const [style, setStyle] = useState<ThankYouStyle>(() => (localStorage.getItem('sr-ty-style') as ThankYouStyle) || 'ty1');
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const h = (e: Event) => { setPreview(null); setB((e as CustomEvent).detail); };
    window.addEventListener('sr-completed', h);
    window.addEventListener('sr-thankyou', h);
    return () => { window.removeEventListener('sr-completed', h); window.removeEventListener('sr-thankyou', h); };
  }, []);
  useEffect(() => {
    if (!b) return;
    let cancel = false; setBusy(true);
    renderThankYouCard(b, style)
      .then((blob) => { if (!cancel) setPreview({ url: URL.createObjectURL(blob), blob }); })
      .catch(() => toast.error('Could not create the card'))
      .finally(() => !cancel && setBusy(false));
    return () => { cancel = true; };
  }, [b, style]);
  const send = async () => {
    if (!preview || !b) return;
    localStorage.setItem('sr-ty-style', style);
    await shareBlob(preview.blob, `SR-thank-you-${firstName(b.clientName) || 'client'}.png`, 'Thank you');
  };
  return (
    <Dialog open={!!b} onOpenChange={(o) => !o && setB(null)}>
      <DialogContent className="bg-black border-[3px] border-primary max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-primary flex items-center gap-2"><Heart className="w-5 h-5" /> VIP Gratitude Card</DialogTitle>
          <DialogDescription className="text-white">Preview for <b>{firstName(b?.clientName)}</b> before sending.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-2">
          {THANK_YOU_STYLES.map((st) => (
            <button key={st.key} onClick={() => setStyle(st.key)} className={`rounded-lg overflow-hidden border-[3px] ${style === st.key ? 'border-primary' : 'border-transparent opacity-60'}`}>
              <img src={st.url} alt={st.label} className="w-full aspect-square object-cover" />
            </button>
          ))}
        </div>
        <div className="relative min-h-[200px] flex items-center justify-center">
          {preview && <img src={preview.url} alt="Card preview" className={`w-full rounded-lg ${busy ? 'opacity-40' : ''}`} />}
          {busy && <p className="absolute text-primary text-sm">Creating…</p>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => setB(null)}>Close</Button>
          <Button className="btn-gold gap-2" disabled={!preview || busy} onClick={send}><Share2 className="w-4 h-4" /> Send / save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
