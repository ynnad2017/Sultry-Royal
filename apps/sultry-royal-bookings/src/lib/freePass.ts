import { loadRemote } from './card';

export const FREE_PASS_URL = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/qHGUdB4Urm4PFc7fLc6zm9/pasted-image-1798235079289-zw31v5h5.jpeg';
export type FreePass = { name: string; service: string; duration: string; message: string };

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []; let line = '';
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** Free-session VIP pass: name after "Dear", gift details and thank-you message in the golden box. */
export async function renderFreePass(p: FreePass): Promise<Blob> {
  const img = await loadRemote(FREE_PASS_URL);
  if (!img) throw new Error('Could not load design');
  await document.fonts?.ready;
  const k = img.width / 1024;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6 * k;
  // Name after "Dear"
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#f3d27a';
  let s = 40; ctx.font = `italic 700 ${s * k}px "Playfair Display", Georgia, serif`;
  while (ctx.measureText(p.name).width > 330 * k && s > 18) { s--; ctx.font = `italic 700 ${s * k}px "Playfair Display", Georgia, serif`; }
  ctx.fillText(p.name, 212 * k, 776 * k);
  // Golden box
  const cx = 370 * k, maxW = 580 * k;
  ctx.textAlign = 'center';
  const g = ctx.createLinearGradient(0, 1015 * k, 0, 1055 * k); g.addColorStop(0, '#fff1b0'); g.addColorStop(1, '#d4a52c');
  ctx.fillStyle = g; s = 30; ctx.font = `700 ${s * k}px "Cinzel", Georgia, serif`;
  const title = `FREE ${p.service || 'SESSION'}`.toUpperCase();
  while (ctx.measureText(title).width > maxW && s > 12) { s--; ctx.font = `700 ${s * k}px "Cinzel", Georgia, serif`; }
  ctx.fillText(title, cx, 1050 * k);
  ctx.fillStyle = '#f2e6c9'; ctx.font = `600 ${20 * k}px "Manrope", sans-serif`;
  if (p.duration) ctx.fillText(p.duration, cx, 1080 * k);
  let ts = 20, lines: string[] = [];
  do { ctx.font = `italic ${ts * k}px "Playfair Display", Georgia, serif`; lines = wrap(ctx, p.message, maxW); ts -= 1; } while (lines.length * ts * 1.25 > 55 && ts > 10);
  const lh = (ts + 1) * 1.25 * k; let y = (p.duration ? 1106 : 1086) * k;
  lines.forEach((l) => { ctx.fillText(l, cx, y); y += lh; });
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'));
}
