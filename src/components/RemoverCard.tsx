import { useCallback, useEffect, useRef, useState } from 'react'
import { CircleAlert, RotateCcw, ShieldCheck, X } from 'lucide-react'
import type { RemoverState } from '../hooks/useRemover'
import type { ModelId } from '../lib/models'
import { MAX_FILE_BYTES, MAX_INPUT_DIMENSION, formatBytes } from '../lib/image'
import { ProcessingCard } from './ProcessingCard'
import { QualityPicker } from './QualityPicker'
import { ResultView } from './ResultView'
import { Uploader, type SampleImage } from './Uploader'

interface RemoverCardProps {
  remover: RemoverState
  samples?: SampleImage[]
}

export function RemoverCard({ remover, samples }: RemoverCardProps) {
  const [modelId, setModelId] = useState<ModelId>('fast')
  const cardRef = useRef<HTMLDivElement>(null)
  const previousPhase = useRef(remover.phase)
  const { start } = remover

  const onFile = useCallback(
    (file: File) => {
      void start(file, modelId)
    },
    [modelId, start],
  )

  const isBusy = remover.phase === 'processing'
  const showResult = remover.result !== null

  // Bring the canvas into view when work starts and when the result lands. The
  // card is below the hero, so on a laptop the download/compare controls would
  // otherwise appear off-screen.
  useEffect(() => {
    const was = previousPhase.current
    previousPhase.current = remover.phase

    if (was === remover.phase) return
    if (remover.phase === 'idle') return

    const timer = window.setTimeout(() => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [remover.phase])

  return (
    <div
      ref={cardRef}
      id="remover"
      className="relative mx-auto w-full max-w-3xl scroll-mt-24"
    >
      <div className="pointer-events-none absolute -inset-x-8 -top-10 h-48 rounded-[50%] bg-emerald-300/20 blur-3xl" />

      <div className="relative rounded-[2rem] border border-slate-200/90 bg-white p-3 shadow-[0_30px_80px_-32px_rgb(15_23_42/0.28)] sm:p-5">
        {!showResult && remover.error && (
          <div
            role="alert"
            data-testid="error"
            className="mb-3 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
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

        {showResult ? (
          <ResultView remover={remover} />
        ) : isBusy && remover.originalUrl ? (
          <ProcessingCard
            originalUrl={remover.originalUrl}
            fileName={remover.fileName}
            status={remover.status}
            onCancel={remover.reset}
          />
        ) : remover.phase === 'error' ? (
          <div
            data-testid="error"
            className="flex min-h-[320px] flex-col items-center justify-center rounded-[1.4rem] border border-amber-200 bg-amber-50/70 px-6 py-10 text-center"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <CircleAlert className="size-6" />
            </span>
            <h2 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-slate-900">
              We couldn&apos;t process that image
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              {remover.error ?? 'Something went wrong. Try a different image.'}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Try a smaller image, close other tabs, or switch to Fast/Balanced if Best was selected.
            </p>
            <button
              type="button"
              onClick={remover.reset}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <RotateCcw className="size-4" />
              Try another image
            </button>
          </div>
        ) : (
          <>
            <Uploader
              onFile={onFile}
              samples={samples}
              fastReady={remover.fastReady}
              disabled={isBusy}
            />
            <QualityPicker
              value={modelId}
              onChange={setModelId}
              disabled={isBusy}
              fastReady={remover.fastReady}
            />
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          100% local processing
        </span>
        <span className="size-1 rounded-full bg-slate-300" />
        <span>JPG, PNG or WebP</span>
        <span className="size-1 rounded-full bg-slate-300" />
        <span>Up to {formatBytes(MAX_FILE_BYTES)}</span>
        <span className="size-1 rounded-full bg-slate-300" />
        <span>Max {MAX_INPUT_DIMENSION}px</span>
      </div>
    </div>
  )
}
