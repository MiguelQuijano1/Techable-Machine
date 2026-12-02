interface ConfidenceRingProps {
  value: number
  size?: number
}

const R = 27
const C = 2 * Math.PI * R

export default function ConfidenceRing({ value, size = 64 }: ConfidenceRingProps) {
  const clamped = Math.max(0, Math.min(1, value))
  const pct = Math.round(clamped * 100)
  return (
    <svg
      className="ring"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={`Confianza ${pct} por ciento`}
    >
      <circle className="ring-track" cx="32" cy="32" r={R} />
      <circle
        className="ring-bar"
        cx="32"
        cy="32"
        r={R}
        strokeDasharray={C}
        strokeDashoffset={C * (1 - clamped)}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="38" textAnchor="middle">
        {pct}
      </text>
    </svg>
  )
}
