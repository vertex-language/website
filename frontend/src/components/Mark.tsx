// The Vertex mark: eight chevrons pointing at the centre, clipped to a circle.
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 720 720" width={size} height={size} aria-hidden="true">
      <defs>
        <clipPath id="vertex-mark-ring">
          <circle cx="360" cy="360" r="228" />
        </clipPath>
      </defs>
      <g
        clipPath="url(#vertex-mark-ring)"
        fill="none"
        stroke="currentColor"
        strokeWidth="40"
        strokeLinejoin="round"
      >
        <polyline points="257.39,78.09 360.00,236.00 462.61,78.09" />
        <polyline points="486.79,88.11 447.68,272.32 631.89,233.21" />
        <polyline points="641.91,257.39 484.00,360.00 641.91,462.61" />
        <polyline points="631.89,486.79 447.68,447.68 486.79,631.89" />
        <polyline points="462.61,641.91 360.00,484.00 257.39,641.91" />
        <polyline points="233.21,631.89 272.32,447.68 88.11,486.79" />
        <polyline points="78.09,462.61 236.00,360.00 78.09,257.39" />
        <polyline points="88.11,233.21 272.32,272.32 233.21,88.11" />
      </g>
    </svg>
  )
}

export function Wordmark({ suffix }: { suffix?: string }) {
  return (
    <span className="wordmark">
      <Mark />
      <span className="wordmark-text">Vertex</span>
      {suffix && <span className="wordmark-suffix">{suffix}</span>}
    </span>
  )
}
