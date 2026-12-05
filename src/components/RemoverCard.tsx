import { useCallback, useEffect, useRef, useState } from 'react'
import { CircleAlert, RotateCcw, X } from 'lucide-react'
import type { RemoverState } from '../hooks/useRemover'
import type { ModelId } from '../lib/models'
import { ProcessingCard } from './ProcessingCard'
import { QualityPicker } from './QualityPicker'
import { ResultView } from './ResultView'
import { Uploader } from './Uploader'

interface RemoverCardProps {
  remover: RemoverState
}

export function RemoverCard({ remover }: RemoverCardProps) {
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
      className="relative mx-auto w-full max-w-3xl -rotate-[0.25deg] scroll-mt-28"
    >
      <div className="relative rounded-[1.75rem] border border-[#e7ded3] bg-[#fffdf8] p-3 shadow-[0_30px_70px_-28px_rgb(15_23_42/0.35)] sm:p-5">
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

      <span className="tape tape-left" aria-hidden="true" />
      <span className="tape tape-right" aria-hidden="true" />
      <span className="tape tape-bottom" aria-hidden="true" />
    </div>
  )
}
