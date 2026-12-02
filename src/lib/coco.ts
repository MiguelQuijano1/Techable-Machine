import type { ObjectDetection } from '@tensorflow-models/coco-ssd'

export type CocoDetector = ObjectDetection

let pending: Promise<CocoDetector> | null = null

// El modelo vive en public/models/coco-ssd: se carga desde el propio proyecto, sin internet
const modelUrl = () => new URL(`${import.meta.env.BASE_URL}models/coco-ssd/model.json`, window.location.href).href

/** Carga (una sola vez) TensorFlow.js + COCO-SSD bajo demanda. */
export function getCocoDetector(): Promise<CocoDetector> {
  if (!pending) {
    pending = (async () => {
      const tf = await import('@tensorflow/tfjs')
      await tf.ready()
      const cocoSsd = await import('@tensorflow-models/coco-ssd')
      return cocoSsd.load({ modelUrl: modelUrl() })
    })().catch((e) => {
      pending = null
      throw e
    })
  }
  return pending
}
