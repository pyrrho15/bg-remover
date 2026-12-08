import { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { cn } from '../lib/cn'

interface BeforeAfterProps {
  originalUrl: string
  resultUrl: string
  width: number
  height: number
  alt?: string
  maxHeight?: number
}

function clamp(value: number): number {
  return Math.min(100, Math.max(0, value))
}

export function BeforeAfter({
  originalUrl,
  resultUrl,
  width,
  height,
  alt,
  maxHeight = 560,
}: BeforeAfterProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState(50)
  const [dragging, setDragging] = useState(false)

  const updateFromPointer = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setPosition(clamp(((clientX - rect.left) / rect.width) * 100))
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 2
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setPosition((value) => clamp(value - step))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setPosition((value) => clamp(value + step))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setPosition(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setPosition(100)
    }
  }

  return (
    <div>
      <div
        ref={containerRef}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          setDragging(true)
          updateFromPointer(event.clientX)
        }}
        onPointerMove={(event) => {
          if (!dragging) return
          updateFromPointer(event.clientX)
        }}
        onPointerUp={(event) => {
          setDragging(false)
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
          }
        }}
        onPointerCancel={() => setDragging(false)}
        className={cn(
          'relative w-full touch-none select-none overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200',
          dragging ? 'cursor-grabbing' : 'cursor-ew-resize',
        )}
        style={{ aspectRatio: `${width} / ${height}`, maxHeight }}
      >
        <img
          src={originalUrl}
          alt={alt ? `${alt} — original` : 'Original image'}
          data-testid="original-image"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />

        <div
          className="checkerboard absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <img
            src={resultUrl}
            alt={alt ? `${alt} — background removed` : 'Background removed'}
            data-testid="result-image"
            draggable={false}
            className="pointer-events-none h-full w-full object-contain"
          />
        </div>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-slate-950/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
          Before
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-emerald-500/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
          After
        </span>

        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after comparison"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${Math.round(position)}% original visible`}
          onKeyDown={onKeyDown}
          className="absolute inset-y-0 z-10 flex -translate-x-1/2 items-center justify-center outline-none"
          style={{ left: `${position}%` }}
        >
          <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(15_23_42/0.12)]" />
          <span className="relative grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2">
            <MoveHorizontal className="size-4" />
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between px-1">
        <p className="text-[11px] text-slate-500">Drag the divider to compare</p>
        <p className="text-[11px] tabular-nums text-slate-500">{Math.round(position)}%</p>
      </div>
    </div>
  )
}
