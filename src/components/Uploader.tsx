import { useCallback, useEffect, useRef, useState } from 'react'
import { CloudUpload, ImagePlus, ShieldCheck, Sparkles } from 'lucide-react'
import { ACCEPT_ATTRIBUTE, MAX_FILE_BYTES, MAX_INPUT_DIMENSION, formatBytes } from '../lib/image'
import { cn } from '../lib/cn'

interface UploaderProps {
  onFile: (file: File) => void
  fastReady?: boolean
  disabled?: boolean
}

export function Uploader({ onFile, fastReady, disabled }: UploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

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

          <span className="liquid-glass mt-6 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-slate-900 backdrop-blur-xl backdrop-saturate-150 transition duration-300 group-hover:-translate-y-0.5">
            <ImagePlus className="size-4 text-emerald-600" />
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
    </div>
  )
}
