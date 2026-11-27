import {
  ArrowRight,
  Check,
  CircleAlert,
  Cpu,
  Download,
  LoaderCircle,
  Lock,
  RotateCcw,
  Sparkles,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react'
import type { RemoverState } from '../hooks/useRemover'
import { downloadBlob, fileBaseName } from '../lib/image'
import { formatModelSize, MODELS, type ModelId } from '../lib/models'
import { cn } from '../lib/cn'
import { BeforeAfter } from './BeforeAfter'

interface ResultViewProps {
  remover: RemoverState
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.max(1, Math.round(ms))} ms`
  return `${(ms / 1000).toFixed(1)} s`
}

function upgradesFor(modelId: ModelId): ModelId[] {
  if (modelId === 'fast') return ['balanced', 'best']
  if (modelId === 'balanced') return ['best']
  return []
}

export function ResultView({ remover }: ResultViewProps) {
  const result = remover.result
  if (!result) return null

  const model = MODELS[result.modelId]
  const upgrades = upgradesFor(result.modelId)
  const filename = `cutora-${fileBaseName(remover.fileName ?? 'image')}.png`
  const percent =
    remover.status?.progress === null || remover.status?.progress === undefined
      ? null
      : Math.max(0, Math.min(100, Math.round(remover.status.progress * 100)))

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 px-1 pb-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="size-5" strokeWidth={2.5} />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.025em] text-slate-900 sm:text-2xl">
              Background removed
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {result.width} × {result.height} · transparent PNG
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="model-badge"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
          >
            {result.modelId === 'best' ? (
              <Sparkles className="size-3.5 text-indigo-500" />
            ) : result.modelId === 'balanced' ? (
              <Zap className="size-3.5 text-emerald-600" />
            ) : (
              <Zap className="size-3.5 text-amber-500" />
            )}
            {model.name}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {result.backend === 'webgpu' ? (
              <Zap className="size-3.5 text-emerald-600" />
            ) : (
              <Cpu className="size-3.5 text-slate-500" />
            )}
            {result.backend === 'webgpu' ? 'GPU' : 'CPU'} ·{' '}
            {formatDuration(result.inferenceMs)}
          </span>
        </div>
      </div>

      {remover.error && (
        <div
          role="alert"
          data-testid="error"
          className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <p className="flex-1">{remover.error}</p>
          <button
            type="button"
            onClick={remover.clearError}
            aria-label="Dismiss"
            className="rounded-md p-0.5 text-amber-700 hover:bg-amber-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {remover.isEnhancing && (
        <div
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-900">
            <LoaderCircle className="size-4 animate-spin" />
            <span>{remover.status?.message ?? 'Running a higher-quality model…'}</span>
          </div>
          {percent !== null && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-200/70">
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width] duration-300"
                style={{ width: `${Math.max(3, percent)}%` }}
              />
            </div>
          )}
          <p className="mt-1.5 text-[11px] text-emerald-700">
            Your current image stays available while this runs.
          </p>
        </div>
      )}

      <BeforeAfter
        originalUrl={remover.originalUrl!}
        resultUrl={result.url}
        width={result.width}
        height={result.height}
        alt={remover.fileName ?? 'image'}
      />

      <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_auto]">
        <button
          type="button"
          data-testid="download-button"
          onClick={() => downloadBlob(result.blob, filename)}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Download className="size-4" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={remover.reset}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <RotateCcw className="size-4" />
          New image
        </button>
      </div>

      {upgrades.length > 0 && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 ring-1 ring-slate-200">
              <WandSparkles className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">Want cleaner edges?</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-500">
                Run a higher-quality model on the same image. It downloads once and stays cached
                on this device.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {upgrades.map((id) => {
              const upgrade = MODELS[id]
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`enhance-${id}`}
                  disabled={remover.isEnhancing}
                  onClick={() => void remover.enhance(id)}
                  className={cn(
                    'inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800',
                    remover.isEnhancing && 'cursor-not-allowed opacity-50',
                  )}
                >
                  {upgrade.name}
                  <span className="font-normal text-slate-400">
                    {formatModelSize(upgrade.sizeMB)}
                  </span>
                  <ArrowRight className="size-3.5" />
                </button>
              )
            })}
          </div>

          {result.modelId === 'fast' && (
            <p className="mt-2.5 text-[11px] text-slate-500">
              Fast is a quick preview. Balanced is usually the best speed-to-quality trade-off.
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col items-center justify-between gap-2 px-1 text-[11px] text-slate-500 sm:flex-row">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="size-3" />
          Processed on this device. No upload, no storage.
        </span>
        <span className="truncate">
          {result.backend === 'webgpu' ? 'WebGPU' : 'WebAssembly'} · {model.license} model
        </span>
      </div>
    </div>
  )
}
