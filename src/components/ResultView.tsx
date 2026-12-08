import {
  Check,
  CircleAlert,
  Cpu,
  Download,
  Lock,
  Plus,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import type { RemoverState } from '../hooks/useRemover'
import { downloadBlob, fileBaseName } from '../lib/image'
import { MODELS } from '../lib/models'
import { BeforeAfter } from './BeforeAfter'
import { QualityPicker } from './QualityPicker'

interface ResultViewProps {
  remover: RemoverState
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.max(1, Math.round(ms))} ms`
  return `${(ms / 1000).toFixed(1)} s`
}

export function ResultView({ remover }: ResultViewProps) {
  const result = remover.result
  if (!result) return null

  const model = MODELS[result.modelId]
  const filename = `picxel-${fileBaseName(remover.fileName ?? 'image')}.png`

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

      <BeforeAfter
        originalUrl={remover.originalUrl!}
        resultUrl={result.url}
        width={result.width}
        height={result.height}
        alt={remover.fileName ?? 'image'}
      />

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="download-button"
          onClick={() => downloadBlob(result.blob, filename)}
          className="group relative inline-flex h-12 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-xl border border-[#e7ded3] bg-[#fffdf8] px-2 text-[13px] font-semibold text-slate-900 shadow-[0_12px_24px_-20px_rgb(15_23_42/0.45)] transition hover:border-[#d8cbbb]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-14 -top-16 size-40 rotate-[18deg] rounded-full opacity-80 blur-[2px] transition-transform duration-500 group-hover:scale-110"
            style={{
              background:
                'conic-gradient(from 210deg at 50% 50%, #CEE3FD 0deg 120deg, #FBEBA5 120deg 240deg, #F7D2E7 240deg 360deg)',
            }}
          />
          <span className="relative inline-flex items-center gap-1.5">
            <Download className="size-3.5" />
            Download PNG
          </span>
        </button>

        <button
          type="button"
          onClick={remover.reset}
          className="inline-flex h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-[13px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <Plus className="size-3.5" />
          New image
        </button>
      </div>

      <QualityPicker
        value={result.modelId}
        onChange={(id) => void remover.enhance(id)}
        disabled={remover.isEnhancing}
        lockedValue={result.modelId}
      />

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
