import { Check, Cpu, Lock, Sparkles, Zap } from 'lucide-react'
import { MODEL_ORDER, MODELS, formatModelSize, type ModelId } from '../lib/models'
import { cn } from '../lib/cn'

interface QualityPickerProps {
  value: ModelId
  onChange: (modelId: ModelId) => void
  disabled?: boolean
  fastReady?: boolean
  lockedValue?: ModelId
  stacked?: boolean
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

export function QualityPicker({
  value,
  onChange,
  disabled,
  fastReady,
  lockedValue,
  stacked,
}: QualityPickerProps) {
  const selected = MODELS[value]

  return (
    <div className={cn('border-slate-100', stacked ? 'mt-4 pt-4' : 'mt-5 border-t pt-5')}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-lg font-semibold text-slate-900 sm:text-xl">Quality</p>
          <p className="mt-1 text-sm text-slate-500">
            Each model downloads once, then stays cached on this device.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-500">
          {formatModelSize(selected.sizeMB)} · {selected.license}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Background removal quality"
        className={cn('mt-3 grid gap-2', stacked ? 'grid-cols-1' : 'sm:grid-cols-3')}
      >
        {MODEL_ORDER.map((id) => {
          const model = MODELS[id]
          const Icon = ICONS[id]
          const active = value === id
          const ready = id === 'fast' && fastReady
          const locked = lockedValue === id
          const unavailable = disabled || locked

          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={unavailable}
              data-testid={`quality-${id}`}
              onClick={() => onChange(id)}
              className={cn(
                'relative flex items-center gap-3 rounded-xl border p-3 text-left transition',
                active
                  ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                unavailable && 'cursor-not-allowed opacity-60',
              )}
            >
              <span
                className={cn(
                  'grid size-10 shrink-0 place-items-center rounded-lg sm:size-12',
                  active ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600',
                )}
              >
                <Icon className="size-4 sm:size-5" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="font-crafty text-xl leading-none text-slate-900 sm:text-xl">
                    {model.name}
                  </span>
                  {locked ? (
                    <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-600">
                      Current
                    </span>
                  ) : (
                    ready && (
                      <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-700">
                        Ready
                      </span>
                    )
                  )}
                </span>
                <span className="mt-1 block font-sans text-xs font-medium text-slate-500 sm:text-sm">
                  {BADGES[id]} · {formatModelSize(model.sizeMB)}
                </span>
              </span>

              {active && (
                <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-emerald-500 text-white">
                  {locked ? (
                    <Lock className="size-3" strokeWidth={2.5} />
                  ) : (
                    <Check className="size-3" strokeWidth={3} />
                  )}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
