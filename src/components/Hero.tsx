import { Check, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import type { RemoverState } from '../hooks/useRemover'
import type { SampleImage } from './Uploader'
import { RemoverCard } from './RemoverCard'

interface HeroProps {
  remover: RemoverState
  samples?: SampleImage[]
}

const TRUST = ['No uploads', 'No sign-up', 'Free to use']

export function Hero({ remover, samples }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden pb-12 pt-8 sm:pb-24 sm:pt-20">
      <div className="hero-glow pointer-events-none absolute inset-0 -z-10" />
      <div className="fine-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="animate-fade-up mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-emerald-800 shadow-sm backdrop-blur">
            <ShieldCheck className="size-3.5" />
            100% private · runs in your browser
          </span>

          <h1 className="mt-4 text-[2.15rem] font-semibold leading-[1.02] tracking-[-0.04em] text-slate-950 sm:mt-6 sm:text-6xl sm:leading-[0.98] lg:text-7xl">
            Remove image backgrounds
            <span className="block text-slate-500">
              without <br className="sm:hidden" />
              uploading a thing.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-7 text-slate-600 sm:mt-6 sm:text-lg sm:leading-8">
            Drop in a photo and get a clean, transparent PNG in seconds. It all runs on your
            device — no uploads, no account.
          </p>

          <div className="mt-4 hidden flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:mt-6 sm:flex">
            {TRUST.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-600" strokeWidth={2.5} />
                {item}
              </span>
            ))}
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <Sparkles className="size-3.5 text-emerald-600" />
              GPU-accelerated when available
            </span>
          </div>
        </div>

        <div
          className="animate-fade-up mt-8 sm:mt-12"
          style={{ animationDelay: '80ms' }}
        >
          <RemoverCard remover={remover} samples={samples} />
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="size-3.5" />
            Instant preview
          </span>
          <span className="size-1 rounded-full bg-slate-300" />
          <span>People</span>
          <span className="size-1 rounded-full bg-slate-300" />
          <span>Products</span>
          <span className="size-1 rounded-full bg-slate-300" />
          <span>Pets</span>
          <span className="size-1 rounded-full bg-slate-300" />
          <span>Logos</span>
        </div>
      </div>
    </section>
  )
}
