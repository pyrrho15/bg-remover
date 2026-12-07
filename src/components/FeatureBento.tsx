import {
  HardDrive,
  ImagePlus,
  Layers,
  Lock,
  MousePointerClick,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import type { ReactNode } from 'react'

interface Feature {
  title: string
  body: string
  color: string
  art: ReactNode
}

const CHECKER =
  'conic-gradient(#dbe3ee 25%, transparent 0 50%, #dbe3ee 0 75%, transparent 0)'

function BrowserArt() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="w-[78%] overflow-hidden rounded-2xl border border-white/80 bg-white/85 shadow-[0_16px_34px_-22px_rgb(15_23_42/0.55)]">
        <div className="flex items-center gap-1.5 border-b border-slate-200/70 px-3 py-2">
          <span className="size-1.5 rounded-full bg-[#F7D2E7]" />
          <span className="size-1.5 rounded-full bg-[#FBEBA5]" />
          <span className="size-1.5 rounded-full bg-[#CEE3FD]" />
        </div>
        <div className="flex items-center gap-2.5 px-3 py-3">
          <span className="h-11 w-9 shrink-0 rounded-md bg-gradient-to-br from-[#CEE3FD] to-[#F7D2E7]" />
          <span className="grid flex-1 gap-1.5">
            <span className="h-1.5 w-full rounded-full bg-slate-200" />
            <span className="h-1.5 w-3/4 rounded-full bg-slate-200" />
            <span className="h-1.5 w-1/2 rounded-full bg-slate-200" />
          </span>
        </div>
      </div>

      <span className="absolute -bottom-2 right-[9%] grid size-11 place-items-center rounded-full border border-white bg-slate-900 text-white shadow-[0_12px_22px_-12px_rgb(15_23_42/0.8)]">
        <Lock className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
      </span>
    </div>
  )
}

function ChipArt() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative grid size-24 place-items-center rounded-2xl border border-white/80 bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,.8)]">
        <span className="absolute -top-1.5 left-1/2 h-3 w-8 -translate-x-1/2 rounded-sm bg-white/70" />
        <span className="absolute -bottom-1.5 left-1/2 h-3 w-8 -translate-x-1/2 rounded-sm bg-white/70" />
        <span className="absolute -left-1.5 top-1/2 h-8 w-3 -translate-y-1/2 rounded-sm bg-white/70" />
        <span className="absolute -right-1.5 top-1/2 h-8 w-3 -translate-y-1/2 rounded-sm bg-white/70" />
        <span className="grid size-14 place-items-center rounded-xl bg-slate-900 text-[#FBEBA5] shadow-inner">
          <Zap className="size-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>

      <span className="absolute bottom-3 left-4 rounded-full bg-slate-900/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
        WebGPU
      </span>
      <span className="absolute bottom-3 right-4 rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-600">
        WASM fallback
      </span>
    </div>
  )
}

function DropArt() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="w-[82%] rounded-xl border border-dashed border-slate-900/20 bg-white/55 p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-slate-600 shadow-sm">
            <ImagePlus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="grid flex-1 gap-1.5">
            <span className="h-1.5 w-20 rounded-full bg-slate-300/80" />
            <span className="h-1.5 w-12 rounded-full bg-slate-200" />
          </span>
        </div>
      </div>

      <span className="absolute bottom-3 right-[8%] flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-[9px] font-semibold text-white shadow-lg">
        <MousePointerClick className="size-3" aria-hidden="true" />
        No sign-up
      </span>
    </div>
  )
}

function TransparencyArt() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div
        className="relative h-24 w-32 overflow-hidden rounded-xl border border-white/80 shadow-[0_14px_28px_-20px_rgb(15_23_42/0.5)]"
        style={{ backgroundImage: CHECKER, backgroundSize: '12px 12px' }}
      >
        <div className="absolute inset-y-0 left-0 w-[58%] bg-gradient-to-br from-[#F7D2E7] via-[#FBEBA5] to-[#CEE3FD]" />
        <div className="absolute inset-y-0 left-[58%] w-px bg-white/80" />
        <span className="absolute bottom-1.5 left-1.5 rounded bg-white/80 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-slate-600">
          Before
        </span>
        <span className="absolute bottom-1.5 right-1.5 rounded bg-slate-900/80 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white">
          After
        </span>
      </div>

      <span className="absolute right-[7%] top-3 flex items-center gap-1 rounded-md bg-slate-900 px-2 py-1 text-[9px] font-semibold text-white">
        <Layers className="size-3" aria-hidden="true" />
        PNG · 4096px
      </span>
    </div>
  )
}

function CacheArt() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="flex flex-col items-center gap-1.5">
        <span className="relative grid size-16 place-items-center rounded-2xl border border-white/80 bg-white/70 text-slate-700 shadow-[0_14px_28px_-20px_rgb(15_23_42/0.45)]">
          <HardDrive className="size-7" strokeWidth={1.5} aria-hidden="true" />
          <span className="absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-slate-900 text-white">
            <Zap className="size-3" strokeWidth={2} aria-hidden="true" />
          </span>
        </span>
        <span className="mt-2 h-2 w-24 rounded-full bg-white/55" />
        <span className="h-2 w-16 rounded-full bg-white/70" />
      </div>

      <span className="absolute right-4 top-4 rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-600">
        Cached
      </span>
    </div>
  )
}

const FEATURES: Feature[] = [
  {
    title: 'Private by design',
    body: 'No upload endpoint, no image database, no account. The pixels never leave your browser tab.',
    color: '#CEE3FD',
    art: <BrowserArt />,
  },
  {
    title: 'GPU when available',
    body: 'Uses WebGPU on supported browsers and falls back to multi-threaded WebAssembly on the CPU.',
    color: '#FBEBA5',
    art: <ChipArt />,
  },
  {
    title: 'No sign-up, no queue',
    body: 'Open the page, drop a photo, download the result. The whole flow takes seconds.',
    color: '#F7D2E7',
    art: <DropArt />,
  },
  {
    title: 'Transparent, not approximated',
    body: 'You get a real alpha channel PNG up to 4096px on the long edge — ready for design tools.',
    color: '#FFFDF8',
    art: <TransparencyArt />,
  },
  {
    title: 'Models cached locally',
    body: 'Your browser keeps the model after the first download, so repeat removals start instantly.',
    color: '#E8F1FD',
    art: <CacheArt />,
  },
]

function BentoCard({ feature, className }: { feature: Feature; className?: string }) {
  return (
    <article
      className={`group relative flex h-full min-h-[320px] flex-col overflow-hidden rounded-[1.5rem] border border-white/70 p-5 shadow-[0_20px_45px_-30px_rgb(15_23_42/0.35)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-6 lg:min-h-0 ${className ?? ''}`}
      style={{ backgroundColor: feature.color }}
    >
      <h3 className="relative z-10 max-w-[18ch] font-crafty text-2xl leading-[1.05] text-slate-900 sm:text-[1.7rem]">
        {feature.title}
      </h3>

      <div className="relative my-4 flex min-h-[150px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/60 bg-white/25">
        <div className="pointer-events-none absolute -left-8 top-4 size-24 rounded-full bg-white/40" />
        <div className="pointer-events-none absolute -right-6 bottom-2 size-32 rounded-full bg-white/25" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(15,23,42,0.12)_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
        <div className="relative z-10 h-full w-full">{feature.art}</div>
      </div>

      <p className="relative z-10 font-sans text-sm leading-6 text-slate-700">{feature.body}</p>
    </article>
  )
}

export function FeatureBento() {
  return (
    <section id="features" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/70 px-3 py-1.5 text-[11px] font-medium text-slate-600">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Built to stay out of the way
          </span>
          <h2 className="mt-4 font-crafty text-4xl font-normal leading-tight text-slate-950 sm:text-5xl">
            The little things, handled.
          </h2>
        </div>

        <div className="mt-12 grid gap-4 lg:min-h-[680px] lg:grid-cols-[0.92fr_1.65fr]">
          <div className="grid gap-4 lg:grid-rows-[1.15fr_0.85fr]">
            <BentoCard feature={FEATURES[0]} />
            <BentoCard feature={FEATURES[1]} />
          </div>

          <div className="grid gap-4 lg:grid-rows-[0.8fr_1.2fr]">
            <div className="grid gap-4 sm:grid-cols-2">
              <BentoCard feature={FEATURES[2]} />
              <BentoCard feature={FEATURES[3]} />
            </div>
            <BentoCard feature={FEATURES[4]} />
          </div>
        </div>
      </div>
    </section>
  )
}
