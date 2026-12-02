import type { Detection, EngineKind, ModelStatus, Prediction } from '../types'
import ConfidenceRing from './ConfidenceRing'
import Panel from './Panel'

interface ResultsProps {
  predictions: Prediction[]
  top: Prediction | null
  detection: Detection | null
  live: boolean
  kind: EngineKind | null
  modelStatus: ModelStatus
  modelError: string | null
}

export default function Results({ predictions, top, detection, live, kind, modelStatus, modelError }: ResultsProps) {
  let name = 'Sin señal'
  let sub = 'Enciende la cámara para empezar.'
  if (live && detection) {
    name = detection.label
    sub = 'Coincidencia más alta'
  } else if (live) {
    name = 'Buscando objeto…'
    sub = 'Acerca un objeto al centro del encuadre.'
  }

  return (
    <Panel title="Resultado" className="flex min-h-[200px] flex-col lg:min-h-0 lg:flex-1">
      <div className="mb-4 flex shrink-0 items-center gap-4">
        <ConfidenceRing value={detection?.confidence ?? 0} size={58} />
        <div className="min-w-0">
          <div
            className={`break-words font-display text-xl font-semibold leading-tight ${detection ? 'text-primary glow-text' : ''}`}
          >
            {name}
          </div>
          <div className="text-sm text-base-content/55">{sub}</div>
        </div>
      </div>

      <ul className="grid min-h-0 flex-1 content-start gap-3 overflow-y-auto pr-1">
        {predictions.map((p) => {
          const isTop = live && top?.className === p.className
          const isHit = detection?.label === p.className
          return (
            <li key={p.className} className={`bar-row grid gap-1.5 ${isHit ? 'hit' : ''}`}>
              <div className="flex justify-between gap-3 text-sm">
                <span className={isTop ? 'text-primary' : 'text-base-content/80'}>{p.className}</span>
                <span className="tabular-nums text-base-content/50">{(p.probability * 100).toFixed(0)}%</span>
              </div>
              <div className="seg-track">
                <div className="seg-fill" style={{ transform: `scaleX(${p.probability})` }} />
              </div>
            </li>
          )
        })}
        {kind === 'coco' && predictions.length === 0 && (
          <li className="text-sm text-base-content/45">{live ? 'Sin objetos a la vista.' : 'Aquí aparecerán los objetos que vea la cámara.'}</li>
        )}
      </ul>

      {modelStatus === 'loading' && (
        <p className="mt-3 shrink-0 text-xs text-base-content/50">Cargando motor de visión…</p>
      )}
      {modelStatus === 'ready' && kind === 'coco' && (
        <p className="mt-3 shrink-0 text-xs text-base-content/50">
          Detección general de 80 objetos comunes (celular, botella, taza, laptop, mouse, libro…). Para tus propios objetos
          copia tu modelo de Teachable Machine en <code className="text-primary">public/model</code>.
        </p>
      )}
      {modelStatus === 'error' && modelError && (
        <p role="alert" className="mt-3 shrink-0 rounded-xl border border-error/40 bg-error/10 px-3 py-2 text-xs text-error">
          {modelError}
        </p>
      )}
    </Panel>
  )
}
