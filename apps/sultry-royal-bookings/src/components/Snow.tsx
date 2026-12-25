/** Soft falling snow in the header, fading out just above the menu bar. Shows until 20 March 2027. */
const FLAKES = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37) % 100, size: 2 + ((i * 7) % 4), dur: 5 + ((i * 13) % 6), delay: -((i * 11) % 10), drift: ((i % 5) - 2) * 6,
}));

export default function Snow() {
  if (Date.now() > new Date('2027-03-20T23:59:59').getTime()) return null;
  return (
    <div className="snow-layer pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {FLAKES.map((f, i) => (
        <span key={i} className="snowflake" style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: `${f.drift}px` }} />
      ))}
    </div>
  );
}
