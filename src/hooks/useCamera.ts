import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { CameraStatus, Facing } from '../types'

function describeError(e: unknown): string {
  const name = e instanceof DOMException ? e.name : ''
  if (name === 'NotAllowedError') return 'Permiso denegado. Permite el acceso a la cámara en tu navegador y vuelve a intentar.'
  if (name === 'NotFoundError') return 'No se encontró ninguna cámara conectada.'
  if (name === 'NotReadableError') return 'La cámara está siendo usada por otra aplicación. Ciérrala e intenta de nuevo.'
  return 'No se pudo encender la cámara. Revisa los permisos e intenta de nuevo.'
}

export function useCamera(videoRef: RefObject<HTMLVideoElement>) {
  const streamRef = useRef<MediaStream | null>(null)
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [facing, setFacing] = useState<Facing>('user')

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(
    async (mode: Facing = facing) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Tu navegador no permite usar la cámara. Abre el sitio con HTTPS o desde localhost.')
        setStatus('error')
        return
      }
      setStatus('starting')
      setError(null)
      releaseStream()
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: mode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 },
          },
          audio: false,
        })
        streamRef.current = stream

        // Enfoque y exposición automáticos continuos (si la cámara los soporta): un objeto borroso se confunde más
        const track = stream.getVideoTracks()[0]
        track
          ?.applyConstraints({
            advanced: [{ focusMode: 'continuous', exposureMode: 'continuous', whiteBalanceMode: 'continuous' }],
          } as unknown as MediaTrackConstraints)
          .catch(() => {
            /* la cámara no soporta estos controles: se usa la configuración por defecto */
          })

        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          await video.play()
        }
        setStatus('live')
      } catch (e) {
        releaseStream()
        setError(describeError(e))
        setStatus('error')
      }
    },
    [facing, releaseStream, videoRef],
  )

  const stop = useCallback(() => {
    releaseStream()
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('idle')
  }, [releaseStream, videoRef])

  const flip = useCallback(async () => {
    const next: Facing = facing === 'user' ? 'environment' : 'user'
    setFacing(next)
    if (status === 'live') await start(next)
  }, [facing, start, status])

  useEffect(() => releaseStream, [releaseStream])

  return { status, error, facing, start, stop, flip }
}