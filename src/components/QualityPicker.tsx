import { Check, Cpu, Sparkles, Zap } from 'lucide-react'
import { MODEL_ORDER, MODELS, formatModelSize, type ModelId } from '../lib/models'
import { cn } from '../lib/cn'

interface QualityPickerProps {
  value: ModelId
  onChange: (modelId: ModelId) => void
  disabled?: boolean
  fastReady?: boolean
}

const ICONS: Record<ModelId, typeof Zap> = {
  fast: Zap,
  balanced: Sparkles,
  best: Cpu,
}

const BADGES: Partial<Record<ModelId, string>> = {
  fast: 'Instant',
  balanced: 'Sharper',
  best: 'Finest detail',
}

export function QualityPicker({ value, onChange, disabled, fastReady }: QualityPickerProps) {
  const selected = MODELS[value]

  return (
    <div className="mt-5 border-t border-slate-100 pt-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">Quality</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Each model downloads once, then stays cached on this device.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500">
          {formatModelSize(selected.sizeMB)} · {selected.license}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Background removal quality"
        className="mt-3 grid gap-2 sm:grid-cols-3"
      >
        {MODEL_ORDER.map((id) => {
          const model = MODELS[id]
          const Icon = ICONS[id]
          const active = value === id
          const ready = id === 'fast' && fastReady

          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              data-testid={`quality-${id}`}
              onClick={() => onChange(id)}
              className={cn(
                'relative flex items-start gap-3 rounded-xl border p-3 text-left transition',
                active
                  ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                disabled && 'cursor-not-allowed opacity-60',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg',
                  active ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600',
                )}
              >
                <Icon className="size-4" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-900">{model.name}</span>
                  {ready && (
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-700">
                      Ready
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                  {model.tagline}
                </span>
                <span className="mt-1 block text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  {BADGES[id]} · {formatModelSize(model.sizeMB)}
                </span>
              </span>

              {active && (
                <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-emerald-500 text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              )}
            </button>
          )
        })}
      </div>

      {value === 'best' && (
        <p className="mt-2.5 text-[11px] leading-4 text-slate-500">
          Best downloads {formatModelSize(MODELS.best.sizeMB)}. WebGPU is strongly recommended;
          on a CPU it can take several seconds per image and may not work on older phones.
        </p>
      )}
    </div>
  )
}
