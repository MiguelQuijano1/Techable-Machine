import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Box } from '../types'

interface BoxesProps {
  boxes: Box[]
  videoRef: RefObject<HTMLVideoElement>
  mirrored: boolean
  main: { label: string; confidence: number } | null
}

/** Dibuja un recuadro sobre cada objeto detectado, respetando el recorte (cover) y el espejo del video. */
export default function Boxes({ boxes, videoRef, mirrored, main }: BoxesProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = layerRef.current
    if (!el) return
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const video = videoRef.current
  const vw = video?.videoWidth ?? 0
  const vh = video?.videoHeight ?? 0
  const ready = size.w > 0 && vw > 0 && vh > 0
  const scale = ready ? Math.max(size.w / vw, size.h / vh) : 1
  const offsetX = ready ? (size.w - vw * scale) / 2 : 0
  const offsetY = ready ? (size.h - vh * scale) / 2 : 0

  return (
    <div ref={layerRef} className="det-layer" aria-hidden="true">
      {ready &&
        boxes.map((b, i) => {
          const w = b.w * scale
          const h = b.h * scale
          let x = b.x * scale + offsetX
          const y = b.y * scale + offsetY
          if (mirrored) x = size.w - (x + w)
          const isMain = main !== null && b.label === main.label && b.confidence === main.confidence
          return (
            <div
              key={b.id ?? `${b.label}-${i}`}
              className={`det-box ${isMain ? 'main' : ''}`}
              style={{
                left: x,
                top: y,
                width: w,
                height: h,
                opacity: b.stale ? 0.5 : 1,
                transition: 'left 0.1s linear, top 0.1s linear, width 0.1s linear, height 0.1s linear, opacity 0.2s',
              }}
            >
              <i />
              <i />
              <i />
              <i />
              <span className="det-label">
                {b.label} · {Math.round(b.confidence * 100)}%
              </span>
            </div>
          )
        })}
    </div>
  )
}