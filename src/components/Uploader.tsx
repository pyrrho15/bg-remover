import { useCallback, useEffect, useRef, useState } from 'react'
import { CloudUpload, ImagePlus, ShieldCheck, Sparkles } from 'lucide-react'
import { ACCEPT_ATTRIBUTE, MAX_FILE_BYTES, MAX_INPUT_DIMENSION, formatBytes } from '../lib/image'
import { cn } from '../lib/cn'

export interface SampleImage {
  src: string
  label: string
  fileName: string
}

interface UploaderProps {
  onFile: (file: File) => void
  samples?: SampleImage[]
  fastReady?: boolean
  disabled?: boolean
}

export function Uploader({ onFile, samples = [], fastReady, disabled }: UploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [sampleError, setSampleError] = useState<string | null>(null)

  const openPicker = useCallback(() => {
    if (!disabled) inputRef.current?.click()
  }, [disabled])

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0]
      if (file) onFile(file)
    },
    [onFile],
  )

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (disabled) return

      const data = event.clipboardData
      let file = data?.files?.[0]

      // Safari sometimes puts a pasted screenshot in items instead of files.
      if (!file && data?.items) {
        for (const item of Array.from(data.items)) {
          if (item.kind === 'file' && item.type.startsWith('image/')) {
            file = item.getAsFile() ?? undefined
            if (file) break
          }
        }
      }

      if (!file) return
      event.preventDefault()
      onFile(file)
    }

    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [disabled, onFile])

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className="sr-only"
        data-testid="file-input"
        onChange={(event) => {
          handleFiles(event.target.files)
          event.target.value = ''
        }}
        tabIndex={-1}
      />

      <div
        role="button"
        tabIndex={0}
        aria-label="Upload an image"
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openPicker()
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
          setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          if (!disabled) handleFiles(event.dataTransfer.files)
        }}
        className={cn(
          'group relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[1.4rem] border-2 border-dashed px-6 py-10 text-center transition-all sm:min-h-[340px]',
          dragging
            ? 'border-emerald-400 bg-emerald-50/80'
            : 'border-slate-200 bg-slate-50/60 hover:border-emerald-300 hover:bg-emerald-50/40',
          disabled && 'pointer-events-none opacity-60',
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_45%_at_50%_0%,rgb(16_185_129/0.08),transparent_70%)]" />

        <div className="relative flex flex-col items-center">
          <div className="relative grid size-16 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-[0_12px_30px_-16px_rgb(15_23_42/0.35)] transition-transform group-hover:-translate-y-0.5">
            <CloudUpload className="size-7" strokeWidth={1.8} />
            <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-emerald-500 text-white shadow-sm">
              <Sparkles className="size-3.5" />
            </span>
          </div>

          <h2 className="mt-6 text-xl font-semibold tracking-[-0.025em] text-slate-900 sm:text-2xl">
            Drop an image here
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            or click to browse · paste from your clipboard
          </p>

          <span className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-slate-900 px-6 text-sm font-medium text-white shadow-sm transition group-hover:bg-slate-800">
            <ImagePlus className="size-4" />
            Choose image
          </span>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-slate-500">
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">JPG</span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">PNG</span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">WebP</span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">
              up to {formatBytes(MAX_FILE_BYTES)}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">
              max {MAX_INPUT_DIMENSION}px
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          Your image is processed on this device and never uploaded.
        </span>
        {fastReady && (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Fast model ready
          </span>
        )}
      </div>

      {samples.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
            No image handy? Try a sample
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {samples.map((sample) => (
              <button
                key={sample.src}
                type="button"
                onClick={async (event) => {
                  event.stopPropagation()
                  setSampleError(null)
                  try {
                    const response = await fetch(sample.src)
                    if (!response.ok) throw new Error(`HTTP ${response.status}`)
                    const blob = await response.blob()
                    onFile(
                      new File([blob], sample.fileName, {
                        type: blob.type || 'image/jpeg',
                      }),
                    )
                  } catch {
                    setSampleError('That sample could not be loaded. Please choose a file instead.')
                  }
                }}
                className="group/sample flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-1.5 pr-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <img
                  src={sample.src}
                  alt=""
                  className="size-10 rounded-lg object-cover"
                  loading="lazy"
                />
                <span className="text-xs font-medium text-slate-700">{sample.label}</span>
              </button>
            ))}
          </div>
          {sampleError && <p className="mt-2 text-xs text-amber-700">{sampleError}</p>}
        </div>
      )}
    </div>
  )
}
