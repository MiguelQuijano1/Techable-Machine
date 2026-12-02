import { useEffect, useState } from 'react'
import { APP_NAME } from '../config'
import Logo from './Logo'

interface BootSequenceProps {
  onDone: () => void
}

const LINES = [
  [`${APP_NAME.toLowerCase()}.core v1.0`, 'ok'],
  ['módulo de cámara', 'ok'],
  ['motor de visión', 'ok'],
  ['teachable machine', 'en espera'],
  ['sistema listo', 'ok'],
] as const

const STEP = 330
const START = 250

export default function BootSequence({ onDone }: BootSequenceProps) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }
    const total = START + LINES.length * STEP + 450
    const t1 = setTimeout(() => setLeaving(true), total)
    const t2 = setTimeout(onDone, total + 750)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [onDone])

  return (
    <div
      className={`fixed inset-0 z-50 grid place-items-center bg-base-100 px-6 transition-[opacity,filter] duration-700 ${
        leaving ? 'pointer-events-none opacity-0 blur-md' : ''
      }`}
      role="status"
      aria-label={`Iniciando ${APP_NAME}`}
    >
      <div className="w-full max-w-sm font-mono text-sm">
        <div className="mb-6 flex items-center gap-4">
          <Logo size={64} />
          <div className="font-display text-3xl font-bold tracking-wide text-primary glow-text">{APP_NAME}</div>
        </div>
        <ul className="space-y-1.5">
          {LINES.map(([name, state], i) => (
            <li key={name} className="boot-line flex justify-between" style={{ animationDelay: `${START + i * STEP}ms` }}>
              <span className="text-base-content/80">
                <span className="text-primary">&gt;</span> {name}
              </span>
              <span className={state === 'ok' ? 'text-primary' : 'text-warning'}>{state}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 h-px w-full bg-primary/15">
          <div className="boot-bar h-px bg-primary shadow-[0_0_10px_var(--g)]" />
        </div>
        <button
          type="button"
          onClick={onDone}
          className="mt-5 text-xs text-base-content/40 transition-colors hover:text-primary"
        >
          Saltar intro
        </button>
      </div>
    </div>
  )
}
