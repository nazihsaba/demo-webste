/** Five stars, filled to the exact rating: 4.6 fills 92%. */
export function Stars({ rating, className = "", label }: { rating: number; className?: string; label?: string }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span className={`relative inline-block leading-none tracking-[0.12em] ${className}`} role="img" aria-label={label ?? `${rating.toFixed(1)} / 5`}>
      <span className="opacity-25">★★★★★</span>
      <span className="absolute inset-y-0 start-0 overflow-hidden whitespace-nowrap" style={{ width: `${pct}%` }} aria-hidden="true">
        ★★★★★
      </span>
    </span>
  );
}
