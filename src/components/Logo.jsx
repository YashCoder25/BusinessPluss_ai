// Original BusinessPulse mark: gradient rounded square with three rising bars.
export function Mark({ size = 28 }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[9px] grad-x" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="#141414">
        <rect x="3" y="12" width="4.5" height="9" rx="1.2" />
        <rect x="9.75" y="7" width="4.5" height="14" rx="1.2" />
        <rect x="16.5" y="3" width="4.5" height="18" rx="1.2" />
      </svg>
    </span>
  )
}

export default function Logo({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2.5 rounded-md" aria-label="BusinessPulse AI home">
      <Mark />
      <span className="hidden text-[17px] font-semibold leading-none tracking-tight text-ink sm:inline">BusinessPulse AI</span>
    </button>
  )
}
