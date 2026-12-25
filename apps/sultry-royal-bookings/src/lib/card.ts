import { format, isToday, isTomorrow, differenceInMinutes } from 'date-fns';
import { serviceName, bookedPrice, getSettings, firstName } from './services';
import { getLogoData } from '../functions/getLogoData.functions';

export const LOGO_URL = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/twuQoyu7xo7SZ4K2AFGynB/pasted-image-1793884805604-42jbs7rh.jpeg';
export const BG_URL = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/rKqYxdswz4Db6AsuY2BpHc/pasted-image-1798235079275-qakqnya2.jpeg';
export const ME_URL = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/oMTkDXCuxoLfK2F6ATmxiu/pasted-image-1798127892829-0ysfex9d.jpeg';
const U = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/';

type Row = [top: number, bottom: number, baseline: number, right: number];
type Layout = { base: number; x: number; size: number; client: Row; service: Row; price: Row; date: Row; time: Row; location: Row; pill: { x0: number; x1: number; top: number; bottom: number; cx: number; baseline: number } };

const GOLD_LAYOUT: Layout = {
  base: 1024, x: 228, size: 38,
  client: [683, 730, 718, 668], service: [873, 921, 907, 668], price: [962, 1004, 994, 640],
  date: [1096, 1140, 1126, 668], time: [1180, 1220, 1209, 640], location: [1252, 1294, 1286, 668],
  pill: { x0: 236, x1: 576, top: 1016, bottom: 1050, cx: 404, baseline: 1043 },
};
const NEW_LAYOUT: Layout = {
  base: 844, x: 188, size: 26,
  client: [566, 600, 592, 552], service: [722, 756, 748, 552], price: [792, 826, 818, 470],
  date: [902, 936, 928, 552], time: [970, 1004, 996, 470], location: [1036, 1070, 1062, 552],
  pill: { x0: 196, x1: 464, top: 838, bottom: 866, cx: 330, baseline: 860 },
};

const XMAS_RED: Layout = {
  base: 832, x: 186, size: 26,
  client: [560, 592, 584, 540], service: [712, 744, 736, 540], price: [784, 814, 806, 470],
  date: [892, 924, 914, 545], time: [958, 988, 980, 470], location: [1022, 1054, 1045, 545],
  pill: { x0: 192, x1: 468, top: 825, bottom: 853, cx: 330, baseline: 846 },
};
const XMAS_GOLD: Layout = {
  base: 1122, x: 292, size: 30,
  client: [656, 692, 685, 680], service: [815, 850, 842, 680], price: [891, 927, 918, 600],
  date: [1002, 1038, 1030, 680], time: [1072, 1107, 1100, 600], location: [1146, 1182, 1173, 680],
  pill: { x0: 332, x1: 612, top: 937, bottom: 966, cx: 470, baseline: 960 },
};

export const CARD_THEMES: { key: string; label: string; url: string; layout: Layout; color: string }[] = [
  { key: 'onyx', label: 'Onyx', url: U + 'kHg8DRWknuwjNfkjaynR3C/pasted-image-1794672769620-jdiuqods.jpeg', layout: NEW_LAYOUT, color: '#e8cfa4' },
  { key: 'stones', label: 'Hot stones', url: U + 'pd5ody4E38PDv5s7NfYhtf/pasted-image-1794672769700-nk9qvdff.jpeg', layout: NEW_LAYOUT, color: '#ebc994' },
  { key: 'orchid', label: 'Black orchid', url: U + '3nWgcAwcK1SbNPJRckHeyV/pasted-image-1794672769795-dmda6tvo.jpeg', layout: NEW_LAYOUT, color: '#f3ead8' },
  { key: 'xmas-red', label: 'Christmas red', url: U + 'nrV4w1erHeGh29jP3wDgtD/pasted-image-1797378348829-v3syi7d8.png', layout: XMAS_RED, color: '#ecd3a0' },
  { key: 'pearl', label: 'Pearl', url: U + 'hhYvZqegrfPHVa3bsTyt2W/pasted-image-1794672769838-e5cx971a.jpeg', layout: NEW_LAYOUT, color: '#f3ead8' },
];

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
const imgCache = new Map<string, Promise<HTMLImageElement | null>>();
export function loadRemote(url: string) {
  if (!imgCache.has(url)) imgCache.set(url, getLogoData({ data: { url } }).then((r) => loadImg(r.dataUrl)).catch(() => { imgCache.delete(url); return null; }));
  return imgCache.get(url)!;
}

/** Paints over an area line by line, blending the colours found just left and right of it, so it melts into the design. */
export function erase(ctx: CanvasRenderingContext2D, k: number, x0: number, x1: number, top: number, bottom: number) {
  const L = Math.max(0, Math.round((x0 - 4) * k)), R = Math.round((x1 + 4) * k);
  for (let y = Math.round(top * k); y < Math.round(bottom * k); y++) {
    const a = ctx.getImageData(L, y, 1, 1).data, b = ctx.getImageData(R, y, 1, 1).data;
    const g = ctx.createLinearGradient(L, 0, R, 0);
    g.addColorStop(0, `rgb(${a[0]},${a[1]},${a[2]})`); g.addColorStop(1, `rgb(${b[0]},${b[1]},${b[2]})`);
    ctx.fillStyle = g; ctx.fillRect(L, y, R - L, 1);
  }
}

function durationText(b: Record<string, any>) {
  let mins = 0;
  if (b.sessionStart && b.sessionEnd) mins = differenceInMinutes(new Date(b.sessionEnd), new Date(b.sessionStart));
  else if (b.durationHours) mins = Math.round(Number(b.durationHours) * 60);
  if (mins <= 0) return '';
  const h = Math.floor(mins / 60), m = mins % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h${String(m).padStart(2, '0')} min` : `${h}h`;
}
function dateText(d: Date) {
  const rest = format(d, 'do MMM yyyy');
  return `${isToday(d) ? 'Today' : isTomorrow(d) ? 'Tomorrow' : format(d, 'EEEE')} ${rest}`;
}

export async function renderConfirmationCard(b: Record<string, any>, themeKey?: string): Promise<Blob> {
  const theme = CARD_THEMES.find((t) => t.key === (themeKey ?? getSettings().theme)) ?? CARD_THEMES[0];
  const tpl = await loadRemote(theme.url);
  if (!tpl) throw new Error('Could not load card design');
  const c = document.createElement('canvas'); c.width = tpl.width; c.height = tpl.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(tpl, 0, 0);
  const Lo = theme.layout, k = tpl.width / Lo.base;
  await document.fonts?.ready;

  const font = (px: number) => `bold ${px * k}px "Times New Roman", Georgia, serif`;
  const write = (text: string, [top, bottom, baseline, right]: Row) => {
    erase(ctx, k, Lo.x - 6, right, top, bottom);
    ctx.fillStyle = theme.color; ctx.textAlign = 'left';
    let s = Lo.size; ctx.font = font(s);
    while (ctx.measureText(text).width > (right - Lo.x - 6) * k && s > 12) { s--; ctx.font = font(s); }
    ctx.fillText(text, Lo.x * k, baseline * k);
  };

  const d = b.sessionStart ? new Date(b.sessionStart) : null;
  write(firstName(b.clientName), Lo.client);
  write(serviceName(b), Lo.service);
  write(`${bookedPrice(b)} €`, Lo.price);
  write(d ? dateText(d) : '—', Lo.date);
  write(d ? format(d, 'HH:mm') : '—', Lo.time);
  const addr = (b.location || getSettings().address || '').trim();
  if (addr && addr !== 'Rue du midi 133') write(addr, Lo.location);

  const P = Lo.pill;
  erase(ctx, k, P.x0, P.x1, P.top, P.bottom);
  const px = ctx.getImageData(Math.round(P.cx * k), Math.round(((P.top + P.bottom) / 2) * k), 1, 1).data;
  const light = px[0] * 0.3 + px[1] * 0.59 + px[2] * 0.11 > 120;
  ctx.fillStyle = light ? '#1a1206' : '#e8cfa4'; ctx.textAlign = 'center';
  const dur = durationText(b), str = `Duration: ${dur || '—'}`;
  let s = Lo.size * 0.8; ctx.font = font(s);
  while (ctx.measureText(str).width > (P.x1 - P.x0 - 10) * k && s > 10) { s--; ctx.font = font(s); }
  ctx.fillText(str, P.cx * k, P.baseline * k);

  return new Promise((res, rej) => c.toBlob((bl) => (bl ? res(bl) : rej(new Error('Could not create card'))), 'image/png'));
}

export async function shareBlob(blob: Blob, name: string, title: string) {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); return 'shared'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  return 'downloaded';
}

/** Opens the phone's share sheet (pick WhatsApp) or downloads the card. */
export async function shareConfirmationCard(b: Record<string, any>, themeKey?: string) {
  const blob = await renderConfirmationCard(b, themeKey);
  return shareBlob(blob, `Royal-Confirmation-Pass-${firstName(b.clientName) || 'client'}.png`, 'Royal Confirmation Pass');
}
