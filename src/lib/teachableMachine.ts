import type { Prediction } from '../types'

export interface TMModel {
  predict(video: HTMLVideoElement): Promise<Prediction[]>
  getClassLabels(): string[]
}

const abs = (path: string) => new URL(`${import.meta.env.BASE_URL}${path}`, window.location.href).href

/** Rutas del modelo propio: los archivos viven en public/model */
export function localModelUrls() {
  return { model: abs('model/model.json'), metadata: abs('model/metadata.json') }
}

/**
 * Carga un modelo de imágenes exportado desde Teachable Machine (Tensorflow.js).
 * Reproduce el mismo preprocesado que la librería oficial (recorte cuadrado centrado,
 * normalización a [-1, 1]) pero con el TensorFlow.js empaquetado en el proyecto: sin internet.
 */
export async function loadTeachableMachine(modelUrl: string, metadataUrl: string): Promise<TMModel> {
  const tf = await import('@tensorflow/tfjs')
  await tf.ready()

  const [model, meta] = await Promise.all([
    tf.loadLayersModel(modelUrl),
    fetch(metadataUrl).then((r) => {
      if (!r.ok) throw new Error('metadata.json no encontrado')
      return r.json() as Promise<{ labels: string[]; imageSize?: number }>
    }),
  ])

  const labels = meta.labels
  const size = meta.imageSize ?? 224
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Canvas no disponible')

  return {
    getClassLabels: () => labels,
    async predict(video) {
      // Igual que cropTo() de Teachable Machine: escala el lado corto a `size` y centra
      const vw = video.videoWidth
      const vh = video.videoHeight
      const scale = size / Math.min(vw, vh)
      const sw = Math.ceil(vw * scale)
      const sh = Math.ceil(vh * scale)
      ctx.drawImage(video, -Math.trunc((sw - size) / 2), -Math.trunc((sh - size) / 2), sw, sh)

      const output = tf.tidy(() => {
        const input = tf.browser.fromPixels(canvas).expandDims(0).toFloat().div(127).sub(1)
        return model.predict(input) as import('@tensorflow/tfjs').Tensor
      })
      const values = await output.data()
      output.dispose()
      return labels.map((className, i) => ({ className, probability: values[i] }))
    },
  }
}
