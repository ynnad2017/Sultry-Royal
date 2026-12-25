export default function SantaHat({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" className={className} aria-hidden>
      <path d="M4 26 C10 8 22 2 32 6 C30 12 33 18 36 22 L8 27 Z" fill="#c8102e" />
      <path d="M32 6 C36 8 37 14 36 20" stroke="#8b0a1f" strokeWidth="1.5" fill="none" />
      <rect x="2" y="24" width="30" height="7" rx="3.5" fill="#fff" />
      <circle cx="36" cy="22" r="4" fill="#fff" />
    </svg>
  );
}
