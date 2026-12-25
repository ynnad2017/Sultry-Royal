import { format } from 'date-fns';
import { loadRemote, erase, shareBlob } from './card';
import { firstName } from './services';

export type ThankYouStyle = 'ty1' | 'ty2' | 'ty3';
const U = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/';

export const THANK_YOU_STYLES: { key: ThankYouStyle; label: string; url: string; top: number; bottom: number; baseline: number; font: string; color: string; dateY: number; dateColor: string }[] = [
  { key: 'ty1', label: 'Script', url: U + 'qkZ5LXosrXFzwyq6Y4NUHp/pasted-image-1793908035682-6r4asz81.jpeg', top: 556, bottom: 602, baseline: 589, font: '500 27px "Manrope", sans-serif', color: '#f2ece0', dateY: 1222, dateColor: 'rgba(214,176,106,0.85)' },
  { key: 'ty2', label: 'Classic', url: U + 'aH1ZnK3UGKnWQAMeADk9E2/pasted-image-1793908035736-zgz2r9j1.jpeg', top: 576, bottom: 622, baseline: 609, font: '500 27px "Manrope", sans-serif', color: '#f2ece0', dateY: 1228, dateColor: 'rgba(214,176,106,0.85)' },
  { key: 'ty3', label: 'Cream', url: U + 'krKAvKrkyftQsXWCRQdBLs/pasted-image-1794672769895-0qmqr9e0.jpeg', top: 718, bottom: 762, baseline: 752, font: 'italic 34px Georgia, "Times New Roman", serif', color: '#3a2810', dateY: 1232, dateColor: 'rgba(120,88,40,0.8)' },
];

/** Uploaded thank-you design with the client's first name, plus a small date at the bottom. */
export type ThankYouKind = 'visit' | 'donation';
export const THANK_YOU_KINDS: { key: ThankYouKind; label: string; line: string }[] = [
  { key: 'visit', label: 'Thank you for your visit', line: 'Thank you for your visit' },
  { key: 'donation', label: 'Thank you for your time & donation', line: 'Thank you for your time and your generous donation' },
];

export async function renderThankYouCard(b: Record<string, any>, style: ThankYouStyle = 'ty1', kind: ThankYouKind = 'visit'): Promise<Blob> {
  const st = THANK_YOU_STYLES.find((s) => s.key === style) ?? THANK_YOU_STYLES[0];
  const tpl = await loadRemote(st.url);
  if (!tpl) throw new Error('Could not load card design');
  const c = document.createElement('canvas'); c.width = tpl.width; c.height = tpl.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(tpl, 0, 0);
  const k = tpl.width / 1254;
  erase(ctx, k, 400, 880, st.top, st.bottom);
  ctx.scale(k, k);
  const text = `✦ ${firstName(b.clientName) || 'Valued Client'} ✦`;
  ctx.fillStyle = st.color; ctx.textAlign = 'center'; ctx.font = st.font;
  ctx.fillText(text, 640, st.baseline);
  void kind;
  const d = b.sessionStart ? new Date(b.sessionStart) : new Date();
  ctx.font = '500 15px Georgia, serif'; ctx.fillStyle = st.dateColor;
  ctx.fillText(format(d, 'EEEE · d MMMM yyyy'), 627, st.dateY);
  return new Promise((res, rej) => c.toBlob((bl) => (bl ? res(bl) : rej(new Error('Could not create card'))), 'image/png'));
}

export async function shareThankYouCard(b: Record<string, any>, style: ThankYouStyle = 'ty1', kind: ThankYouKind = 'visit') {
  const blob = await renderThankYouCard(b, style, kind);
  return shareBlob(blob, `SR-thank-you-${firstName(b.clientName) || 'client'}.png`, 'Thank you');
}
