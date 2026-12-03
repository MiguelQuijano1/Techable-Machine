import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Box, EngineKind, ModelStatus, Prediction } from '../types'
import { loadTeachableMachine, localModelUrls, type TMModel } from '../lib/teachableMachine'
import { getCocoDetector, type CocoDetector } from '../lib/coco'
import { translateLabel } from '../lib/labels'
import { Tracker, type RawDet } from '../lib/tracker'

interface Options {
  videoRef: RefObject<HTMLVideoElement>
  active: boolean
  /** Confianza mínima elegida en Ajustes (0-1) */
  threshold: number
}

const zeros = (labels: string[]): Prediction[] => labels.map((className) => ({ className, probability: 0 }))

/** Una fila por objeto (la de mayor confianza), ordenadas de mayor a menor */
function summarize(found: Box[]): Prediction[] {
  const best = new Map<string, number>()
  for (const b of found) best.set(b.label, Math.max(best.get(b.label) ?? 0, b.confidence))
  return [...best.entries()]
    .map(([className, probability]) => ({ className, probability }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 6)
}

export function useClassifier({ videoRef, active, threshold }: Options) {
  const tmRef = useRef<TMModel | null>(null)
  const cocoRef = useRef<CocoDetector | null>(null)
  const [status, setStatus] = useState<ModelStatus>('loading')
  const [kind, setKind] = useState<EngineKind | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [boxes, setBoxes] = useState<Box[]>([])
  const [fps, setFps] = useState(0)
  const thresholdRef = useRef(threshold)

  useEffect(() => {
    thresholdRef.current = threshold
  }, [threshold])

  // Si hay un modelo en public/model lo usa; si no, usa el detector general (real, sin entrenar)
  useEffect(() => {
    let cancelled = false
      ; (async () => {
        const { model, metadata } = localModelUrls()

        let hasOwnModel = false
        try {
          const res = await fetch(model, { cache: 'no-store' })
          if (res.ok) {
            await res.json()
            hasOwnModel = true
          }
        } catch {
          hasOwnModel = false
        }
        if (cancelled) return

        try {
          if (hasOwnModel) {
            const loaded = await loadTeachableMachine(model, metadata)
            if (cancelled) return
            tmRef.current = loaded
            setPredictions(zeros(loaded.getClassLabels()))
            setKind('tm')
          } else {
            const detector = await getCocoDetector()
            if (cancelled) return
            cocoRef.current = detector
            setPredictions([])
            setKind('coco')
          }
          setStatus('ready')
        } catch {
          if (cancelled) return
          setError(
            hasOwnModel
              ? 'No se pudo cargar tu modelo. Revisa que model.json, metadata.json y weights.bin estén en public/model.'
              : 'No se pudo cargar el detector. Revisa que la carpeta public/models/coco-ssd esté completa y recarga la página.',
          )
          setStatus('error')
        }
      })()

    return () => {
      cancelled = true
    }
  }, [])

  // Bucle de detección sobre el video real
  useEffect(() => {
    if (!active || status !== 'ready' || !kind) {
      setPredictions((prev) => (kind === 'tm' ? prev.map((p) => ({ ...p, probability: 0 })) : []))
      setBoxes([])
      setFps(0)
      return
    }

    let raf = 0
    let cancelled = false
    let busy = false
    let last = 0
    let frames = 0
    let windowStart = performance.now()
    const minGap = kind === 'tm' ? 110 : 50
    const smooth = new Map<string, number>()
    const tracker = new Tracker()

    const tick = async (now: number) => {
      raf = requestAnimationFrame(tick)
      if (busy || now - last < minGap) return
      const video = videoRef.current
      if (!video || video.readyState < 2 || !video.videoWidth) return
      last = now
      busy = true

      try {
        if (kind === 'tm' && tmRef.current) {
          const raw = await tmRef.current.predict(video)
          if (cancelled) return
          setPredictions(
            raw.map((p) => {
              const prev = smooth.get(p.className) ?? p.probability
              const value = prev * 0.55 + p.probability * 0.45
              smooth.set(p.className, value)
              return { className: p.className, probability: value }
            }),
          )
        } else if (kind === 'coco' && cocoRef.current) {
          // Se pide con confianza baja (0.25) y el seguidor decide qué mostrar: así un fotograma flojo no borra el objeto
          const found = await cocoRef.current.detect(video, 20, 0.25)
          if (cancelled) return
          const raw: RawDet[] = found.map((d) => ({
            cls: d.class,
            label: translateLabel(d.class),
            score: d.score,
            x: d.bbox[0],
            y: d.bbox[1],
            w: d.bbox[2],
            h: d.bbox[3],
          }))
          const tracked = tracker.update(raw, performance.now(), thresholdRef.current, video.videoWidth, video.videoHeight)
          setBoxes(tracked)
          setPredictions(summarize(tracked))
        }

        frames += 1
        const t = performance.now()
        if (t - windowStart >= 1000) {
          setFps(Math.round((frames * 1000) / (t - windowStart)))
          frames = 0
          windowStart = t
        }
      } catch {
        /* fotograma fallido: se intenta con el siguiente */
      } finally {
        busy = false
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [active, status, kind, videoRef])

  return { status, kind, error, predictions, boxes, fps }
}