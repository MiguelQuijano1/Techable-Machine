import type { Box } from '../types'

/** Detección cruda del modelo, en píxeles del video */
export interface RawDet {
    cls: string // nombre COCO en inglés (se usa para las reglas)
    label: string // nombre que se muestra
    score: number
    x: number
    y: number
    w: number
    h: number
}

interface Rect {
    x: number
    y: number
    w: number
    h: number
}

interface Track extends Rect {
    id: number
    cls: string
    label: string
    score: number
    hits: number
    lastSeen: number
    confirmed: boolean
}

interface Rule {
    /** Confianza mínima propia de esta clase (se aplica si es mayor que el control de Ajustes) */
    minScore?: number
    /** Relación mínima lado corto / lado largo de la caja (descarta objetos muy alargados) */
    minAspect?: number
}

/**
 * COCO-SSD solo conoce 80 objetos. Cuando le muestras algo que no conoce (un destornillador, por ejemplo)
 * lo confunde con lo más parecido. Estas clases son las que más suelen "robarse" objetos alargados,
 * así que se les exige más confianza.
 */
const STRICT: Rule = { minScore: 0.7 }
const RULES: Record<string, Rule> = {
    'cell phone': { minScore: 0.72, minAspect: 0.3 },
    remote: STRICT,
    knife: STRICT,
    fork: STRICT,
    spoon: STRICT,
    scissors: STRICT,
    toothbrush: STRICT,
    'hair drier': STRICT,
}

const HOLD_MS = 700 // cuánto se mantiene un objeto después de dejar de verlo
const STALE_MS = 300 // pasado este tiempo sin verlo, la caja se dibuja atenuada
const MIN_HITS = 2 // fotogramas necesarios para confirmar un objeto nuevo
const FAST_CONFIRM = 0.85 // con esta confianza se confirma de inmediato
const BOX_ALPHA = 0.55 // suavizado de la caja (1 = sin suavizar)
const SCORE_ALPHA = 0.4 // suavizado de la confianza
const MATCH_IOU = 0.25 // solape mínimo para considerar que es el mismo objeto
const DUP_IOU = 0.6 // dos cajas con más solape que esto son el mismo objeto
const HYSTERESIS = 0.2 // para soltar un objeto, la confianza debe caer este margen bajo la de entrada
const MIN_EXIT = 0.3
const MIN_AREA = 0.004 // área mínima de la caja respecto al cuadro completo

function iou(a: Rect, b: Rect): number {
    const x1 = Math.max(a.x, b.x)
    const y1 = Math.max(a.y, b.y)
    const x2 = Math.min(a.x + a.w, b.x + b.w)
    const y2 = Math.min(a.y + a.h, b.y + b.h)
    const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1)
    const union = a.w * a.h + b.w * b.h - inter
    return union > 0 ? inter / union : 0
}

/**
 * Sigue los objetos de un fotograma al siguiente:
 *  - suaviza la posición y la confianza (la caja ya no salta ni parpadea)
 *  - mantiene el objeto unos instantes si un fotograma falla (ya no lo suelta de golpe)
 *  - histéresis: entra con la confianza de Ajustes y sale solo si cae bastante por debajo
 */
export class Tracker {
    private tracks: Track[] = []
    private nextId = 1

    reset() {
        this.tracks = []
    }

    update(dets: RawDet[], now: number, enter: number, frameW: number, frameH: number): Box[] {
        const frameArea = frameW * frameH

        const usable = dets
            .filter((d) => {
                if (d.w * d.h < frameArea * MIN_AREA) return false
                const minAspect = RULES[d.cls]?.minAspect
                if (minAspect && Math.min(d.w, d.h) / Math.max(d.w, d.h) < minAspect) return false
                return true
            })
            .sort((a, b) => b.score - a.score)

        const matched = new Set<Track>()
        for (const d of usable) {
            let best: Track | null = null
            let bestIou = MATCH_IOU
            for (const t of this.tracks) {
                if (matched.has(t) || t.label !== d.label) continue
                const v = iou(t, d)
                if (v > bestIou) {
                    best = t
                    bestIou = v
                }
            }
            if (best) {
                best.x += (d.x - best.x) * BOX_ALPHA
                best.y += (d.y - best.y) * BOX_ALPHA
                best.w += (d.w - best.w) * BOX_ALPHA
                best.h += (d.h - best.h) * BOX_ALPHA
                best.score += (d.score - best.score) * SCORE_ALPHA
                best.hits += 1
                best.lastSeen = now
                matched.add(best)
            } else {
                const t: Track = {
                    id: this.nextId++,
                    cls: d.cls,
                    label: d.label,
                    x: d.x,
                    y: d.y,
                    w: d.w,
                    h: d.h,
                    score: d.score,
                    hits: 1,
                    lastSeen: now,
                    confirmed: false,
                }
                this.tracks.push(t)
                matched.add(t)
            }
        }

        this.tracks = this.tracks.filter((t) => now - t.lastSeen <= HOLD_MS)

        for (const t of this.tracks) {
            const enterAt = Math.max(enter, RULES[t.cls]?.minScore ?? 0)
            const exitAt = Math.max(MIN_EXIT, enterAt - HYSTERESIS)
            if (!t.confirmed) {
                if (t.score >= enterAt && (t.hits >= MIN_HITS || t.score >= FAST_CONFIRM)) t.confirmed = true
            } else if (t.score < exitAt) {
                t.confirmed = false
            }
        }

        // Si dos clases distintas marcan el mismo objeto (celular + control remoto), gana la de mayor confianza
        const out: Box[] = []
        const confirmed = this.tracks.filter((t) => t.confirmed).sort((a, b) => b.score - a.score)
        for (const t of confirmed) {
            if (out.some((o) => iou(o, t) > DUP_IOU)) continue
            out.push({
                id: t.id,
                label: t.label,
                confidence: t.score,
                x: t.x,
                y: t.y,
                w: t.w,
                h: t.h,
                stale: now - t.lastSeen > STALE_MS,
            })
        }
        return out
    }
}