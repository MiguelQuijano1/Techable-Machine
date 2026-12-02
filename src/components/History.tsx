import type { HistoryEntry } from '../types'
import { APP_NAME } from '../config'
import { TrashIcon } from './Icons'

interface HistoryProps {
  entries: HistoryEntry[]
  onClear: () => void
}

const time = (at: number) => new Date(at).toLocaleTimeString('es-PE', { hour12: false })

export default function History({ entries, onClear }: HistoryProps) {
  return (
    <section
      className="shrink-0 overflow-hidden rounded-2xl border border-primary/20 bg-black/60 font-mono"
      aria-label="Registro de detecciones"
    >
      <div className="flex items-center justify-between border-b border-primary/15 bg-base-200/60 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-primary/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-primary/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-primary/20" />
          <span className="ml-2 text-xs text-base-content/60">{APP_NAME.toLowerCase()} · registro</span>
        </div>
        {entries.length > 0 && (
          <button type="button" className="btn btn-ghost btn-xs gap-1.5 font-sans text-base-content/60 hover:text-error" onClick={onClear}>
            <TrashIcon size={14} /> Limpiar
          </button>
        )}
      </div>
      <div className="h-[112px] overflow-y-auto px-4 py-3 text-sm">
        {entries.length === 0 ? (
          <p className="caret text-base-content/50">
            <span className="text-primary">&gt;</span> esperando objetos
          </p>
        ) : (
          <ul className="space-y-1.5">
            {entries.map((e) => (
              <li key={e.id} className="console-line flex flex-wrap items-baseline gap-x-3">
                <span className="text-base-content/40">[{time(e.at)}]</span>
                <span>
                  <span className="text-primary">&gt;</span> {e.label}
                </span>
                <span className="ml-auto tabular-nums text-primary">{Math.round(e.confidence * 100)}%</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
