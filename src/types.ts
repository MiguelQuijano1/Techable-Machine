export interface Prediction {
  className: string
  probability: number
}

/** Objeto detectado con su recuadro (en píxeles del video) */
export interface Box {
  /** Identificador estable del objeto seguido entre fotogramas */
  id?: number
  /** true si el objeto no se vio en el último instante (se dibuja atenuado) */
  stale?: boolean
  label: string
  confidence: number
  x: number
  y: number
  w: number
  h: number
}

export interface Detection {
  label: string
  confidence: number
}

export interface HistoryEntry {
  id: number
  label: string
  confidence: number
  at: number
}

/** tm = tu modelo de Teachable Machine (public/model) · coco = detector general de 80 objetos */
export type EngineKind = 'tm' | 'coco'
export type ModelStatus = 'loading' | 'ready' | 'error'
export type CameraStatus = 'idle' | 'starting' | 'live' | 'error'
export type Facing = 'user' | 'environment'