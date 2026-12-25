import { loadRemote, erase } from './card';

const U = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/';

export type MenuService = { name: string; price: string; text: string };

export const DEFAULT_SERVICES: MenuService[] = [
  { price: '130', name: 'Swedish Deep Tissues Massage', text: 'A deep tissue Swedish massage where I focus on your tensions and release them from your muscles.' },
  { price: '170', name: 'Sultry Royal Erotic', text: 'An erotic deep tissue massage where we are both naked — enjoy the erotic moment as it should be, with a happy ending.' },
  { price: '190', name: 'Sultry Royal Erotic Plus', text: 'Deep tissues + erotic + suck my **** + happy ending.' },
  { price: '280', name: 'Sultry Royal Massage Plus Sex', text: 'The Royal massage combined with sex, in a hotter, more erotic way.' },
];
const KEY = 'sr-menu-services';
export const loadServices = (): MenuService[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return Array.isArray(v) && v.length === 4 ? v : DEFAULT_SERVICES; } catch { return DEFAULT_SERVICES; } };
export const saveServices = (s: MenuService[]) => localStorage.setItem(KEY, JSON.stringify(s));

type PriceList = { kind: 'list'; base: number; x0: number; x1: number; rows: number[]; half: number; size: number; color: string };
type Details = { kind: 'details'; base: number; cx: number; maxW: number; boxes: [number, number][]; prices?: { y: number; w: number }[]; nameSize: number; textSize: number };
export type MenuDesign = { key: string; label: string; url: string; layout: PriceList | Details };

export const MENU_DESIGNS: MenuDesign[] = [
  { key: 'dark', label: 'Dark menu', url: U + '7HQZtm1oYUAKepMzZhgrvD/pasted-image-1797526099993-feyy90s2.jpeg',
    layout: { kind: 'list', base: 1024, x0: 280, x1: 745, rows: [584, 626, 668, 710], half: 19, size: 27, color: '#ecd6a4' } },
  { key: 'curtain', label: 'Royal prices', url: U + 'vvYxbihXRWg925tipFdMP5/pasted-image-1798235079318-45a8ggzd.jpeg',
    layout: { kind: 'details', base: 1198, cx: 599, maxW: 780, boxes: [[408, 524], [602, 724], [810, 934], [1014, 1134]], prices: [{ y: 380, w: 60 }, { y: 571, w: 60 }, { y: 779, w: 60 }, { y: 985, w: 60 }], nameSize: 30, textSize: 19 } },
];

export async function renderServiceMenu(designKey: string, services: MenuService[]): Promise<Blob> {
  const d = MENU_DESIGNS.find((m) => m.key === designKey) ?? MENU_DESIGNS[0];
  const img = await loadRemote(d.url);
  if (!img) throw new Error('Could not load design');
  await document.fonts?.ready;
  const L = d.layout, k = img.width / L.base;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  if (L.kind === 'list') drawList(ctx, k, L, services); else drawDetails(ctx, k, L, services);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/jpeg', 0.92));
}

function drawList(ctx: CanvasRenderingContext2D, k: number, L: PriceList, services: MenuService[]) {
  services.forEach((s, i) => {
    const y = L.rows[i];
    erase(ctx, k, L.x0, L.x1, y - L.half, y + L.half);
    ctx.font = `${L.size * k}px "Cinzel", Georgia, serif`; ctx.fillStyle = L.color; ctx.textBaseline = 'middle';
    const price = `${s.price}€`;
    let size = L.size;
    while (ctx.measureText(s.name).width + ctx.measureText(price).width > (L.x1 - L.x0 - 40) * k && size > 12) { size--; ctx.font = `${size * k}px "Cinzel", Georgia, serif`; }
    ctx.textAlign = 'left'; ctx.fillText(s.name, L.x0 * k, y * k);
    ctx.textAlign = 'right'; ctx.fillText(price, L.x1 * k, y * k);
    const a = L.x0 * k + ctx.measureText(s.name).width + 10 * k, b = L.x1 * k - ctx.measureText(price).width - 10 * k;
    ctx.font = `${size * 0.7 * k}px Georgia, serif`;
    const dot = ctx.measureText('.').width * 1.6;
    ctx.textAlign = 'left';
    for (let x = a; x < b - dot; x += dot) ctx.fillText('.', x, (y + size * 0.15) * k);
  });
}

function drawDetails(ctx: CanvasRenderingContext2D, k: number, L: Details, services: MenuService[]) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const cx = L.cx * k, maxW = L.maxW * k;
  services.forEach((s, i) => {
    const [top, bottom] = L.boxes[i];
    if (L.prices) {
      const p = L.prices[i];
      erase(ctx, k, L.cx - p.w, L.cx + p.w, p.y - L.nameSize * 0.6, p.y + L.nameSize * 0.6);
      ctx.font = `700 ${L.nameSize * k}px "Cinzel", Georgia, serif`; ctx.fillStyle = '#f3dc9e';
      ctx.fillText(`${s.price}€`, cx, (p.y + L.nameSize * 0.4) * k);
      erase(ctx, k, L.cx - L.maxW / 2 - 4, L.cx + L.maxW / 2 + 4, top, bottom);
    }
    const g = ctx.createLinearGradient(0, top * k, 0, (top + L.nameSize * 1.2) * k);
    g.addColorStop(0, '#fff1b0'); g.addColorStop(1, '#d4a52c');
    let size = L.nameSize; ctx.font = `700 ${size * k}px "Cinzel", Georgia, serif`;
    while (ctx.measureText(s.name.toUpperCase()).width > maxW && size > 6) { size--; ctx.font = `700 ${size * k}px "Cinzel", Georgia, serif`; }
    ctx.fillStyle = g;
    const nameY = top + (bottom - top) * 0.12 + size;
    ctx.fillText(s.name.toUpperCase(), cx, nameY * k);
    let ts = L.textSize; let lines: string[];
    const room = bottom - nameY - 4;
    do { ctx.font = `italic ${ts * k}px "Playfair Display", Georgia, serif`; lines = wrap(ctx, s.text, maxW); ts -= 0.5; } while (lines.length * ts * 1.3 > room && ts > 5);
    ctx.fillStyle = '#f2e6c9';
    const lh = (ts + 0.5) * 1.3 * k;
    lines.forEach((l, j) => ctx.fillText(l, cx, (nameY + 4) * k + (j + 1) * lh));
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, w: number) {
  const out: string[] = []; let line = '';
  for (const word of text.split(/\s+/)) {
    const t = line ? `${line} ${word}` : word;
    if (ctx.measureText(t).width > w && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}
