export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="glow-accent flex h-9 w-9 items-center justify-center rounded-[11px] bg-accent/12">
        {/* Isotipo: una "F" angular de Fuerza Natural */}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M6 4h13l-2.4 4.2H10v3.2h6.2L13.8 15.6H10V22H6V4z"
            fill="#32FF7E"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="text-[15px] font-bold tracking-tight text-fg">
            FUERZA<span className="text-accent"> NATURAL</span>
          </div>
          <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-fg-tertiary">
            Retención
          </div>
        </div>
      )}
    </div>
  );
}
