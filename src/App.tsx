import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Backdrop from './components/Backdrop'
import BootSequence from './components/BootSequence'
import Header from './components/Header'
import Stage from './components/Stage'
import Results from './components/Results'
import Settings from './components/Settings'
import History from './components/History'
import { useCamera } from './hooks/useCamera'
import { useClassifier } from './hooks/useClassifier'
import { beep } from './lib/beep'
import { PERSON_LABEL } from './lib/labels'
import { APP_NAME } from './config'
import type { Detection, HistoryEntry, Prediction } from './types'

// Clases de tu modelo que significan "no hay nada en cámara"
const IDLE_CLASS = /fondo|background|nada|none|vac[ií]o|ninguno|empty/i

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const camera = useCamera(videoRef)
  const [booted, setBooted] = useState(false)
  const [threshold, setThreshold] = useState(0.6)
  const [mirror, setMirror] = useState(true)
  const [sound, setSound] = useState(false)
  const [people, setPeople] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])

  const finishBoot = useCallback(() => setBooted(true), [])

  const live = camera.status === 'live'
  const { status: modelStatus, kind, error: modelError, predictions, boxes, fps } = useClassifier({
    videoRef,
    active: live,
    threshold,
  })

  // Umbral inicial según el motor: tu modelo es más seguro de sí mismo que el detector general
  useEffect(() => {
    if (kind === 'tm') setThreshold(0.8)
    if (kind === 'coco') setThreshold(0.6)
  }, [kind])

  const listed = useMemo(
    () => (kind === 'coco' && !people ? predictions.filter((p) => p.className !== PERSON_LABEL) : predictions),
    [kind, people, predictions],
  )

  // La confianza mínima ya la aplica el seguidor (con histéresis); aquí solo se oculta a las personas si no se piden
  const visibleBoxes = useMemo(() => boxes.filter((b) => people || b.label !== PERSON_LABEL), [boxes, people])

  const top = useMemo(
    () =>
      listed.reduce<Prediction | null>((best, p) => (!best || p.probability > best.probability ? p : best), null),
    [listed],
  )

  const rawDetection = useMemo<Detection | null>(() => {
    if (!live) return null
    if (kind === 'coco') {
      let best: Detection | null = null
      for (const b of visibleBoxes) {
        if (!best || b.confidence > best.confidence) best = { label: b.label, confidence: b.confidence }
      }
      return best
    }
    if (!top || IDLE_CLASS.test(top.className)) return null
    return top.probability >= threshold ? { label: top.className, confidence: top.probability } : null
  }, [live, kind, visibleBoxes, top, threshold])

  // Con tu modelo propio no hay seguidor: se mantiene la detección un instante para que no parpadee
  const TM_HOLD_MS = 700
  const [detection, setDetection] = useState<Detection | null>(null)
  useEffect(() => {
    if (rawDetection) {
      setDetection(rawDetection)
      return
    }
    if (!live || kind !== 'tm') {
      setDetection(null)
      return
    }
    const t = window.setTimeout(() => setDetection(null), TM_HOLD_MS)
    return () => window.clearTimeout(t)
  }, [rawDetection, live, kind])

  // Registro: anota una detección cuando se mantiene estable unos instantes
  const stableTicks = kind === 'coco' ? 4 : 6
  const stable = useRef({ label: '', count: 0 })
  const lastLogged = useRef<string | null>(null)
  const nextId = useRef(1)
  const soundRef = useRef(sound)

  useEffect(() => {
    soundRef.current = sound
  }, [sound])

  useEffect(() => {
    const label = detection?.label ?? ''
    if (stable.current.label === label) stable.current.count += 1
    else stable.current = { label, count: 1 }

    if (stable.current.count < stableTicks) return
    if (!detection) {
      lastLogged.current = null
      return
    }
    if (lastLogged.current === detection.label) return

    lastLogged.current = detection.label
    if (soundRef.current) beep()
    const entry: HistoryEntry = {
      id: nextId.current++,
      label: detection.label,
      confidence: detection.confidence,
      at: Date.now(),
    }
    setHistory((h) => [entry, ...h].slice(0, 20))
  }, [predictions, boxes, detection, stableTicks])

  return (
    <>
      <Backdrop energized={detection !== null} />
      {!booted && <BootSequence onDone={finishBoot} />}
      <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
        <Header live={live} detecting={detection !== null} modelStatus={modelStatus} kind={kind} />
        <main className="mx-auto grid min-h-0 w-full max-w-[1500px] flex-1 gap-4 p-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="flex min-h-0 min-w-0 flex-col gap-3">
            <h1 className="shine shrink-0 font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-[1.7rem]">
              Muestra un objeto a la cámara y {APP_NAME} lo reconoce.
            </h1>
            <Stage
              videoRef={videoRef}
              cameraStatus={camera.status}
              cameraError={camera.error}
              facing={camera.facing}
              mirror={mirror}
              detection={detection}
              boxes={visibleBoxes}
              kind={kind}
              modelStatus={modelStatus}
              fps={fps}
              onStart={() => camera.start()}
              onStop={camera.stop}
              onFlip={camera.flip}
            />
          </div>
          <aside className="flex min-h-0 min-w-0 flex-col gap-3">
            <Results
              predictions={listed}
              top={top}
              detection={detection}
              live={live}
              kind={kind}
              modelStatus={modelStatus}
              modelError={modelError}
            />
            <Settings
              threshold={threshold}
              mirror={mirror}
              sound={sound}
              showPeople={kind === 'coco'}
              people={people}
              onThreshold={setThreshold}
              onMirror={setMirror}
              onSound={setSound}
              onPeople={setPeople}
            />
            <History entries={history} onClear={() => setHistory([])} />
          </aside>
        </main>
      </div>
    </>
  )
}