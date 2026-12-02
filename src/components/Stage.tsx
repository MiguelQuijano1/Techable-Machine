import type { RefObject } from 'react'
import type { Box, CameraStatus, Detection, EngineKind, Facing, ModelStatus } from '../types'
import { APP_NAME } from '../config'
import Boxes from './Boxes'
import ConfidenceRing from './ConfidenceRing'
import { FlipIcon, PowerIcon } from './Icons'

interface StageProps {
  videoRef: RefObject<HTMLVideoElement>
  cameraStatus: CameraStatus
  cameraError: string | null
  facing: Facing
  mirror: boolean
  detection: Detection | null
  boxes: Box[]
  kind: EngineKind | null
  modelStatus: ModelStatus
  fps: number
  onStart: () => void
  onStop: () => void
  onFlip: () => void
}

const glassBtn =
  'btn btn-sm border-primary/30 bg-black/55 font-medium text-base-content backdrop-blur-md hover:border-primary hover:bg-black/75'

export default function Stage({
  videoRef,
  cameraStatus,
  cameraError,
  facing,
  mirror,
  detection,
  boxes,
  kind,
  modelStatus,
  fps,
  onStart,
  onStop,
  onFlip,
}: StageProps) {
  const live = cameraStatus === 'live'
  const starting = cameraStatus === 'starting'
  const locked = live && detection !== null
  const mirrored = mirror && facing === 'user'
  // Con el detector general las cajas siguen a cada objeto; con tu modelo la mira se cierra al centro
  const showReticle = kind === 'tm' || !locked

  return (
    <section
      className="beam-frame lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
      data-live={live}
      data-locked={locked}
      aria-label="Vista de la cámara"
    >
      <div className="beam-inner aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:min-h-0 lg:flex-1">
        <video ref={videoRef} className={`stage-video ${mirrored ? 'mirror' : ''}`} playsInline muted aria-hidden="true" />
        <div className="stage-vignette" />

        {live && (
          <>
            <div className="hud-grid" aria-hidden="true" />

            {kind === 'coco' && <Boxes boxes={boxes} videoRef={videoRef} mirrored={mirrored} main={detection} />}

            {showReticle && (
              <>
                <div className={`reticle ${locked && kind === 'tm' ? 'locked' : ''}`} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className={`crosshair ${locked && kind === 'tm' ? 'locked' : ''}`} aria-hidden="true" />
              </>
            )}
            {!locked && modelStatus === 'ready' && <div className="scanline" aria-hidden="true" />}

            <div className="absolute right-4 top-4 flex gap-2">
              <span className="chip font-mono tabular-nums">{fps} FPS</span>
            </div>

            {modelStatus === 'loading' && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-black/55 backdrop-blur-sm">
                <span className="chip gap-3 px-4 py-2 text-sm text-base-content">
                  <span className="loading loading-spinner loading-xs text-primary" />
                  Cargando motor de visión…
                </span>
              </div>
            )}

            {modelStatus === 'error' && (
              <p
                role="alert"
                className="absolute inset-x-4 top-4 z-10 mx-auto max-w-md rounded-xl border border-error/40 bg-black/75 px-3 py-2 text-sm text-error backdrop-blur"
              >
                El detector no se pudo cargar. Recarga la página; si sigue igual, revisa public/models.
              </p>
            )}

            {detection && (
              <div className="tag" key={detection.label} role="status">
                <ConfidenceRing value={detection.confidence} size={56} />
                <div>
                  <div className="font-display text-lg font-semibold leading-tight">{detection.label}</div>
                  <div className="text-xs text-primary">Objeto detectado</div>
                </div>
              </div>
            )}

            <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-3">
              <button type="button" className={`${glassBtn} gap-2`} onClick={onStop}>
                <PowerIcon size={16} /> Apagar cámara
              </button>
              <button type="button" className={`${glassBtn} btn-square`} onClick={onFlip} aria-label="Cambiar de cámara">
                <FlipIcon size={16} />
              </button>
            </div>
          </>
        )}

        <div className={`idle ${live ? 'open' : ''}`}>
          <div className="flex max-w-md flex-col items-center gap-3">
            <div className="radar" aria-hidden="true">
              <span className="radar-blip" style={{ top: '28%', left: '62%' }} />
              <span className="radar-blip" style={{ top: '66%', left: '32%', animationDelay: '1.4s' }} />
            </div>
            <h2 className="mt-2 font-display text-xl font-semibold glow-text">
              {starting ? 'Iniciando cámara…' : 'La cámara está apagada'}
            </h2>
            <p className="text-sm text-base-content/60">
              Actívala para que {APP_NAME} empiece a reconocer objetos. Todo se procesa en tu navegador.
            </p>
            {cameraError && (
              <p role="alert" className="rounded-xl border border-error/40 bg-error/10 px-3 py-2 text-left text-sm text-error">
                {cameraError}
              </p>
            )}
            <button type="button" className="btn btn-primary cta-pulse mt-1 gap-2 px-8" onClick={onStart} disabled={starting}>
              {starting ? <span className="loading loading-spinner loading-xs" /> : <PowerIcon size={16} />}
              {starting ? 'Esperando permiso…' : 'Encender cámara'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
