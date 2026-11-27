import { LoaderCircle, Lock, X } from 'lucide-react'
import type { RemoveStatus } from '../lib/remover'

interface ProcessingCardProps {
  originalUrl: string
  fileName: string | null
  status: RemoveStatus | null
  onCancel: () => void
}

const STAGE_LABEL: Record<RemoveStatus['stage'], string> = {
  download: 'Downloading model',
  load: 'Loading model',
  preprocess: 'Reading image',
  infer: 'Removing background',
  compose: 'Finishing up',
}

export function ProcessingCard({
  originalUrl,
  fileName,
  status,
  onCancel,
}: ProcessingCardProps) {
  const percent =
    status?.progress === null || status?.progress === undefined
      ? null
      : Math.max(0, Math.min(100, Math.round(status.progress * 100)))

  return (
    <div
      data-testid="processing"
      className="overflow-hidden rounded-[1.4rem] border border-slate-200 bg-slate-950"
    >
      <div className="relative flex min-h-[340px] items-center justify-center bg-slate-900/95 p-4 sm:min-h-[420px]">
        <img
          src={originalUrl}
          alt={fileName ?? 'Selected image'}
          className="max-h-[420px] w-auto max-w-full rounded-lg object-contain opacity-45"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-slate-950/55" />

        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div className="grid size-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur">
            <LoaderCircle className="size-6 animate-spin" />
          </div>

          <p className="mt-5 text-sm font-medium text-emerald-300" aria-live="polite">
            {status ? STAGE_LABEL[status.stage] : 'Preparing'}
          </p>
          <p className="mt-2 max-w-sm text-balance text-lg font-semibold tracking-[-0.02em] text-white sm:text-xl">
            {status?.message ?? 'Getting things ready…'}
          </p>

          {percent !== null && (
            <div className="mt-5 w-full max-w-xs">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-[width] duration-300"
                  style={{ width: `${Math.max(3, percent)}%` }}
                />
              </div>
              <p className="mt-2 text-xs tabular-nums text-white/60">{percent}%</p>
            </div>
          )}

          <p className="mt-6 inline-flex items-center gap-1.5 text-[11px] text-white/55">
            <Lock className="size-3" />
            Running locally · nothing is uploaded
          </p>

          <button
            type="button"
            onClick={onCancel}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-3.5" />
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
