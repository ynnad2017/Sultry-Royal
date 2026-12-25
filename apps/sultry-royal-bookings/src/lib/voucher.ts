import { loadRemote } from './card';

const U = 'https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/';
type Rows = Record<'name' | 'service' | 'valid' | 'from', readonly [number, number, number]>;
// Empty space after each label (design pixels): start x, end x, baseline.
export const VOUCHER_DESIGNS: { key: string; label: string; url: string; base: number; size: number; rows: Rows }[] = [
  { key: 'classic', label: 'Classic', url: U + 'wHnTMb9xhuiDhnT9o6bMZK/pasted-image-1797378349011-n2wyi20m.png', base: 1213, size: 34,
    rows: { name: [612, 920, 727], service: [612, 920, 803], valid: [705, 920, 879], from: [605, 920, 957] } },
  { key: 'spa', label: 'Spa candles', url: U + 'sEzxX6kLXZbx8aQp1Yijsu/pasted-image-1797526100007-px4pa4mu.png', base: 1024, size: 26,
    rows: { name: [480, 730, 603], service: [500, 730, 662], valid: [560, 730, 720], from: [465, 730, 780] } },
];

export type VoucherInput = { name: string; service: string; valid: string; from: string; design?: string };

export async function renderVoucher(v: VoucherInput): Promise<Blob> {
  const D = VOUCHER_DESIGNS.find((d) => d.key === v.design) ?? VOUCHER_DESIGNS[0];
  const ROWS = D.rows, BASE = D.base;
  const img = await loadRemote(D.url);
  if (!img) throw new Error('Could not load voucher design');
  await document.fonts?.ready;
  const k = img.width / BASE;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  ctx.textAlign = 'left';
  (Object.keys(ROWS) as (keyof Rows)[]).forEach((key) => {
    const text = v[key].trim(); if (!text) return;
    const [x0, x1, base] = ROWS[key];
    let s = D.size; const f = () => `italic 700 ${s * k}px "Playfair Display", Georgia, serif`;
    ctx.font = f();
    while (ctx.measureText(text).width > (x1 - x0) * k && s > 14) { s--; ctx.font = f(); }
    const g = ctx.createLinearGradient(0, (base - s) * k, 0, base * k);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#e0b44a');
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 4 * k;
    ctx.fillText(text, x0 * k, base * k);
  });
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'));
}
