/** Whole-app VIP colour schemes. Each sets the colour variables every page, icon, banner and tile uses. */
type Scheme = { key: string; label: string; swatch: string; vars: Record<string, string> };

const v = (primary: string, light: string, border: string, background: string, card: string, muted: string, banner: string): Record<string, string> => ({
  primary, 'primary-light': light, accent: primary, ring: primary, 'chart-1': primary, border, background, card, 'muted-foreground': muted, 'banner-bg': banner,
});

export const COLOR_SCHEMES: Scheme[] = [
  { key: 'gold', label: 'Royal gold', swatch: 'linear-gradient(135deg,#f7dc85,#c9a227 55%,#0a0806)', vars: v('43 74% 49%', '45 95% 70%', '43 45% 30%', '20 14% 4%', '20 12% 7%', '42 70% 78%', '30 30% 7%') },
  { key: 'champagne', label: 'Champagne', swatch: 'linear-gradient(135deg,#f6e7c8,#cfb383 55%,#14110c)', vars: v('38 48% 66%', '40 70% 86%', '38 28% 34%', '30 12% 4%', '30 10% 8%', '38 45% 84%', '32 18% 8%') },
  { key: 'rose-gold', label: 'Rose gold', swatch: 'linear-gradient(135deg,#f5c9b8,#b76e5c 55%,#120808)', vars: v('12 48% 62%', '15 75% 84%', '12 30% 30%', '0 15% 4%', '0 12% 7%', '12 45% 82%', '0 20% 7%') },
  { key: 'platinum', label: 'Platinum', swatch: 'linear-gradient(135deg,#ffffff,#b8bcc4 55%,#0b0c0e)', vars: v('220 10% 74%', '220 20% 94%', '220 8% 30%', '220 12% 4%', '220 10% 8%', '220 12% 80%', '220 12% 7%') },
];

export function applyColors(key: string) {
  const scheme = COLOR_SCHEMES.find((s) => s.key === key) ?? COLOR_SCHEMES[0];
  const root = document.documentElement;
  for (const [k, val] of Object.entries(scheme.vars)) root.style.setProperty(`--${k}`, val);
  root.classList.remove('theme-champagne');
}
