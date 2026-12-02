interface LogoProps {
  size?: number
  /** true mientras hay un objeto detectado: el barrido gira más rápido y brilla */
  detecting?: boolean
  className?: string
}

export default function Logo({ size = 40, detecting = false, className = '' }: LogoProps) {
  return (
    <span
      className={`logo ${className}`}
      style={{ width: size, height: size }}
      data-active={detecting}
      aria-hidden="true"
    >
      <svg className="logo-rings" viewBox="0 0 64 64" fill="none" stroke="var(--g)">
        <circle cx="32" cy="32" r="30" strokeWidth="2" opacity=".85" />
        <circle cx="32" cy="32" r="19" strokeWidth="1.2" opacity=".35" />
        <circle cx="32" cy="32" r="9" strokeWidth="1.2" opacity=".35" />
        <path d="M32 2V62M2 32H62" strokeWidth="1" opacity=".28" />
      </svg>
      <span className="logo-blip" />
    </span>
  )
}
