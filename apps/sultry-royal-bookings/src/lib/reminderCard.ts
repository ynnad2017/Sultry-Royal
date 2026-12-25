import { loadRemote, erase } from './card';

const U = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/';
type Line = { x0: number; x1: number; top: number; bottom: number; cx: number; baseline: number; size: number };
export type ReminderDesign = { key: string; label: string; url: string; base: number; name: Line; when: Line[]; whenColor: string; nameAlign: 'left' };

/** Your three reminder designs: the dots after "Hello Mr" get the client's name, the gold ribbon gets your own words. */
export const REMINDER_DESIGNS: ReminderDesign[] = [
  { key: 'dark', label: 'Dark gold', url: U + 'pDSMa97jiSyGG9KpbnLJCX/pasted-image-1796502119881-k06qrir2.png', base: 1024, nameAlign: 'left',
    name: { x0: 650, x1: 900, top: 540, bottom: 600, cx: 655, baseline: 588, size: 70 },
    when: [{ x0: 215, x1: 815, top: 900, bottom: 975, cx: 512, baseline: 955, size: 60 }], whenColor: '#1c1206' },
  { key: 'satin', label: 'Satin', url: U + 'pAnq91UKtia2nmRDyEdo6c/pasted-image-1796502119907-jsik6fiy.png', base: 1024, nameAlign: 'left',
    name: { x0: 670, x1: 900, top: 545, bottom: 605, cx: 675, baseline: 590, size: 70 },
    when: [{ x0: 440, x1: 790, top: 902, bottom: 955, cx: 612, baseline: 946, size: 46 }, { x0: 440, x1: 790, top: 960, bottom: 1055, cx: 612, baseline: 1045, size: 88 }], whenColor: '#f3d98a' },
  { key: 'light', label: 'Champagne', url: U + 'kb1FpnyT2SZoytpUrr3yov/pasted-image-1796502119945-w4p8h0g2.png', base: 1024, nameAlign: 'left',
    name: { x0: 655, x1: 900, top: 530, bottom: 590, cx: 660, baseline: 578, size: 70 },
    when: [{ x0: 205, x1: 815, top: 880, bottom: 955, cx: 512, baseline: 935, size: 60 }], whenColor: '#4a2e0c' },
];

export const APARTMENT_NOTE = 'Apartment number and floor will be shared once arriving to the building.';

export async function renderReminderCard(designKey: string, name: string, whenText: string, timeLine = ''): Promise<Blob> {
  const d = REMINDER_DESIGNS.find((x) => x.key === designKey) ?? REMINDER_DESIGNS[0];
  const tpl = await loadRemote(d.url);
  if (!tpl) throw new Error('Could not load design');
  const band = Math.round(tpl.width * 0.2);
  const c = document.createElement('canvas'); c.width = tpl.width; c.height = tpl.height + band;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(tpl, 0, 0);
  await document.fonts?.ready;
  const k = tpl.width / d.base;
  const font = (px: number, f: string) => `${f.replace('PX', String(px * k))}`;
  const fit = (text: string, L: Line, f: string) => { let s = L.size; ctx.font = font(s, f); while (ctx.measureText(text).width > (L.x1 - L.x0 - 8) * k && s > 14) { s--; ctx.font = font(s, f); } };

  const N = d.name;
  // Remove the divider line under "Hello Mr" so it never crosses the name
  erase(ctx, k, 110, 914, N.bottom + 8, N.bottom + 72);
  erase(ctx, k, N.x0, N.x1, N.top, N.bottom);
  const nm = `${name.trim() || '…'},`;
  fit(nm, N, 'italic 600 PXpx "Great Vibes", "Playfair Display", Georgia, serif');
  const g = ctx.createLinearGradient(0, N.top * k, 0, N.bottom * k);
  g.addColorStop(0, '#fbe7a6'); g.addColorStop(0.55, '#d4a52c'); g.addColorStop(1, '#a8761a');
  ctx.fillStyle = g; ctx.textAlign = 'left'; ctx.fillText(nm, N.cx * k, N.baseline * k);

  for (const L of d.when) erase(ctx, k, L.x0, L.x1, L.top, L.bottom);
  ctx.textAlign = 'center'; ctx.fillStyle = d.whenColor;
  const lines = d.when.length === 2 ? splitTwo(whenText) : [whenText];
  d.when.forEach((L, i) => { const t = lines[i] ?? ''; fit(t, L, 'bold PXpx "Playfair Display", Georgia, serif'); ctx.fillText(t, L.cx * k, L.baseline * k); });
  // Bottom band: appointment time + apartment note, in bold
  const y0 = tpl.height;
  const bg = ctx.createLinearGradient(0, y0, 0, c.height);
  bg.addColorStop(0, '#1a1207'); bg.addColorStop(1, '#000');
  ctx.fillStyle = bg; ctx.fillRect(0, y0, c.width, band);
  ctx.fillStyle = '#d4af37'; ctx.fillRect(0, y0, c.width, Math.max(2, 3 * k));
  ctx.textAlign = 'center';
  const W = c.width - 60 * k;
  const fitW = (t: string, px: number, f: string) => { let s2 = px; ctx.font = f.replace('PX', String(s2 * k)); while (ctx.measureText(t).width > W && s2 > 12) { s2--; ctx.font = f.replace('PX', String(s2 * k)); } };
  const tl = timeLine || whenText;
  fitW(tl, 52, 'bold PXpx "Playfair Display", Georgia, serif');
  const tg = ctx.createLinearGradient(0, y0, 0, y0 + band / 2); tg.addColorStop(0, '#fbe7a6'); tg.addColorStop(1, '#c9971f');
  ctx.fillStyle = tg; ctx.fillText(tl, c.width / 2, y0 + band * 0.42);
  ctx.fillStyle = '#ffffff';
  const words = APARTMENT_NOTE.split(' '); const half = Math.ceil(words.length / 2);
  const l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' ');
  fitW(l1, 34, 'bold PXpx Manrope, system-ui, sans-serif');
  ctx.fillText(l1, c.width / 2, y0 + band * 0.68); ctx.fillText(l2, c.width / 2, y0 + band * 0.88);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not create card'))), 'image/jpeg', 0.92));
}

// "tomorrow at 17:00" → ["tomorrow at", "17:00"] for the two-line box.
function splitTwo(t: string): string[] {
  const m = t.trim().match(/^(.*?)(\d{1,2}[:h.]\d{2}\.?)$/);
  return m ? [m[1].trim(), m[2]] : [t, ''];
}
