import { loadRemote, erase } from './card';

const U = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/';

type Box = { x0: number; x1: number; cx: number; baseline: number; size: number };
export type FlyerDesign = {
  key: string; label: string; url: string; base: number;
  occasion: Box; price: Box; promo: Box;
  occasionColor: string; priceDark: boolean;
  storyEn?: boolean; storyFr?: boolean;
  ribbon?: Box & { top: number; bottom: number };
};

/** Your clean designs (empty circle / empty box): nothing on the picture is erased, text is only written into the empty places, in the original colours. */
export const FLYER_DESIGNS: FlyerDesign[] = [
  { key: 'portrait', label: 'With photo', url: U + 'mA6h3USc6nTYBGyF2qMGoR/pasted-image-1796844549861-x1r1vria.jpeg', base: 896,
    occasion: { x0: 70, x1: 415, cx: 243, baseline: 540, size: 60 },
    price: { x0: 140, x1: 325, cx: 232, baseline: 735, size: 78 },
    promo: { x0: 145, x1: 320, cx: 232, baseline: 768, size: 18 },
    occasionColor: 'gold', priceDark: true, storyEn: true, storyFr: true },
  { key: 'light', label: 'Ivory', url: U + '98b1yMBymU8eu98v877Yh7/pasted-image-1796844549832-m7ox9g3b.jpeg', base: 1024,
    occasion: { x0: 380, x1: 645, cx: 512, baseline: 875, size: 52 },
    ribbon: { x0: 268, x1: 756, top: 616, bottom: 672, cx: 512, baseline: 662, size: 50 },
    price: { x0: 400, x1: 625, cx: 512, baseline: 950, size: 76 },
    promo: { x0: 410, x1: 615, cx: 512, baseline: 982, size: 18 },
    occasionColor: '#3a2408', priceDark: true, storyEn: true, storyFr: true },
  { key: 'dark', label: 'Black & gold', url: U + 'fXCWjQVnfYVaYcN7o7NCmL/pasted-image-1796844549847-xyj5t5xb.jpeg', base: 1024,
    occasion: { x0: 380, x1: 645, cx: 512, baseline: 875, size: 52 },
    ribbon: { x0: 268, x1: 756, top: 616, bottom: 672, cx: 512, baseline: 662, size: 50 },
    price: { x0: 400, x1: 625, cx: 512, baseline: 950, size: 76 },
    promo: { x0: 410, x1: 615, cx: 512, baseline: 982, size: 18 },
    occasionColor: '#3a2408', priceDark: true, storyEn: true, storyFr: true },
];

export type FlyerInput = { design: string; occasion: string; price?: string; promo?: string; storyEn?: string; storyFr?: string };

const SERIF = '"Cinzel", "Playfair Display", Georgia, serif';

export async function renderFlyer({ design, occasion, price, promo, storyEn, storyFr }: FlyerInput): Promise<Blob> {
  const d = FLYER_DESIGNS.find((x) => x.key === design) ?? FLYER_DESIGNS[0];
  const tpl = await loadRemote(d.url);
  if (!tpl) throw new Error('Could not load flyer design');
  await document.fonts?.ready;
  const k = tpl.width / d.base;

  // Optional story text goes in its own band under the picture, never over it.
  const scratch = document.createElement('canvas').getContext('2d')!;
  const storyW = tpl.width - 80 * k;
  const storyParts = [storyEn, storyFr].map((t) => t?.trim()).filter(Boolean) as string[];
  const storySize = 24 * k, lh = storySize * 1.35;
  scratch.font = `${storySize}px Georgia, serif`;
  const storyLines = storyParts.map((t) => wrap(scratch, t, storyW));
  const band = storyParts.length ? Math.round(storyLines.reduce((n, l) => n + l.length, 0) * lh + storyParts.length * 30 * k + 30 * k) : 0;

  const c = document.createElement('canvas'); c.width = tpl.width; c.height = tpl.height + band;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(tpl, 0, 0);
  ctx.textAlign = 'center';

  const fit = (text: string, b: Box, weight: string, family = SERIF) => {
    let s = b.size; ctx.font = `${weight} ${s * k}px ${family}`;
    while (ctx.measureText(text).width > (b.x1 - b.x0) * k && s > 10) { s--; ctx.font = `${weight} ${s * k}px ${family}`; }
  };
  const goldGrad = (top: number, bottom: number) => {
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, '#fff1b0'); g.addColorStop(0.55, '#d4a52c'); g.addColorStop(1, '#a8761a'); return g;
  };

  if (occasion.trim() && d.ribbon) {
    // The promotion name replaces "EXCLUSIVE OFFER" on the gold ribbon.
    const R = d.ribbon, t = occasion.trim().toUpperCase();
    erase(ctx, k, R.x0, R.x1, R.top, R.bottom);
    fit(t, R, '900');
    ctx.fillStyle = '#2a1a05';
    ctx.fillText(t, R.cx * k, R.baseline * k);
  } else if (occasion.trim()) {
    const O = d.occasion, t = occasion.trim().toUpperCase();
    fit(t, O, '900');
    ctx.fillStyle = d.occasionColor === 'gold' ? goldGrad((O.baseline - O.size) * k, O.baseline * k) : d.occasionColor;
    ctx.fillText(t, O.cx * k, O.baseline * k);
  }
  if (price?.trim()) {
    const P = d.price, t = /€/.test(price) ? price.trim() : `${price.trim()}€`;
    fit(t, P, '800');
    ctx.fillStyle = d.priceDark ? '#2a1a05' : goldGrad((P.baseline - P.size) * k, P.baseline * k);
    ctx.shadowColor = 'rgba(255,240,190,.55)'; ctx.shadowBlur = 3 * k; ctx.shadowOffsetY = 1 * k;
    ctx.fillText(t, P.cx * k, P.baseline * k);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  }
  const line = promo?.trim() || (d.ribbon ? 'EXCLUSIVE OFFER' : '');
  if (line) {
    const B = d.promo;
    fit(line, B, '800');
    ctx.fillStyle = '#2a1a05';
    ctx.fillText(line, B.cx * k, B.baseline * k);
  }

  if (band) {
    const y0 = tpl.height;
    const bg = ctx.createLinearGradient(0, y0, 0, c.height); bg.addColorStop(0, '#15100a'); bg.addColorStop(1, '#000');
    ctx.fillStyle = bg; ctx.fillRect(0, y0, c.width, band);
    ctx.fillStyle = '#d4af37'; ctx.fillRect(0, y0, c.width, Math.max(2, 3 * k));
    ctx.font = `${storySize}px Georgia, serif`; ctx.fillStyle = '#f2e6c9';
    let y = y0 + 30 * k + storySize;
    storyLines.forEach((lines, i) => {
      if (i > 0) { ctx.fillStyle = '#d4af37'; ctx.fillRect(c.width / 2 - 60 * k, y - storySize, 120 * k, 1.5 * k); ctx.fillStyle = '#f2e6c9'; y += 20 * k; }
      lines.forEach((l) => { ctx.fillText(l, c.width / 2, y); y += lh; });
      y += 10 * k;
    });
  }

  return new Promise((res, rej) => c.toBlob((bl) => (bl ? res(bl) : rej(new Error('Could not create flyer'))), 'image/jpeg', 0.92));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = [];
  for (const para of text.split(/\n/)) {
    let line = '';
    for (const w of para.split(/\s+/)) {
      const t = line ? `${line} ${w}` : w;
      if (ctx.measureText(t).width > width && line) { out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  return out;
}
