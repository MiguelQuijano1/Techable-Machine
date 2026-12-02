import Panel from './Panel'

interface SettingsProps {
  threshold: number
  mirror: boolean
  sound: boolean
  showPeople: boolean
  people: boolean
  onThreshold: (v: number) => void
  onMirror: (v: boolean) => void
  onSound: (v: boolean) => void
  onPeople: (v: boolean) => void
}

export default function Settings({
  threshold,
  mirror,
  sound,
  showPeople,
  people,
  onThreshold,
  onMirror,
  onSound,
  onPeople,
}: SettingsProps) {
  const pct = Math.round(threshold * 100)
  return (
    <Panel title="Ajustes" className="shrink-0">
      <div>
        <div className="mb-2 flex justify-between text-sm">
          <label htmlFor="threshold">Confianza mínima</label>
          <output htmlFor="threshold" className="font-semibold tabular-nums text-primary">
            {pct}%
          </output>
        </div>
        <input
          id="threshold"
          type="range"
          min={40}
          max={99}
          value={pct}
          onChange={(e) => onThreshold(Number(e.target.value) / 100)}
          className="range range-primary range-xs"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-primary/10 pt-3">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-sm">
          <span>Espejo</span>
          <input type="checkbox" className="toggle toggle-primary toggle-sm" checked={mirror} onChange={(e) => onMirror(e.target.checked)} />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-2 text-sm">
          <span>Sonido</span>
          <input type="checkbox" className="toggle toggle-primary toggle-sm" checked={sound} onChange={(e) => onSound(e.target.checked)} />
        </label>
        {showPeople && (
          <label className="col-span-2 flex cursor-pointer items-center justify-between gap-2 text-sm">
            <span>Detectar también personas</span>
            <input type="checkbox" className="toggle toggle-primary toggle-sm" checked={people} onChange={(e) => onPeople(e.target.checked)} />
          </label>
        )}
      </div>
    </Panel>
  )
}
