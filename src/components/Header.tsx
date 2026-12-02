import type { EngineKind, ModelStatus } from '../types'
import { APP_NAME } from '../config'
import Logo from './Logo'

interface HeaderProps {
  live: boolean
  detecting: boolean
  modelStatus: ModelStatus
  kind: EngineKind | null
}

function engineChip(status: ModelStatus, kind: EngineKind | null) {
  if (status === 'loading') return { text: 'Cargando modelo', dot: 'dot-busy' }
  if (status === 'error') return { text: 'Error de modelo', dot: 'dot-err' }
  return kind === 'tm' ? { text: 'Modelo propio', dot: 'dot-on' } : { text: 'Detección general', dot: 'dot-on' }
}

export default function Header({ live, detecting, modelStatus, kind }: HeaderProps) {
  const engine = engineChip(modelStatus, kind)
  return (
    <header className="z-30 shrink-0 border-b border-primary/10 bg-base-100/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo size={42} detecting={detecting} />
          <div className="leading-tight">
            <div className="font-display text-lg font-bold tracking-wide">{APP_NAME}</div>
            <div className="hidden text-xs text-base-content/50 sm:block">Reconocimiento de objetos en tiempo real</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip">
            <span className={`dot ${live ? 'dot-on' : ''}`} />
            {live ? 'Cámara activa' : 'Cámara apagada'}
          </span>
          <span className="chip">
            <span className={`dot ${engine.dot}`} />
            {engine.text}
          </span>
        </div>
      </div>
    </header>
  )
}
