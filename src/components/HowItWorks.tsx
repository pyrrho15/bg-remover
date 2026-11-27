import {
  ArrowRight,
  Cpu,
  Download,
  ImagePlus,
  Layers,
  Lock,
  MousePointerClick,
  ShieldCheck,
  WandSparkles,
  Zap,
} from 'lucide-react'

const STEPS = [
  {
    number: '01',
    icon: ImagePlus,
    title: 'Drop in an image',
    body: 'Choose a JPG, PNG, or WebP — or paste one straight from your clipboard. Up to 10 MB.',
  },
  {
    number: '02',
    icon: WandSparkles,
    title: 'The model finds the subject',
    body: 'A segmentation model runs locally in a Web Worker, separating the foreground from the background.',
  },
  {
    number: '03',
    icon: Download,
    title: 'Download a clean PNG',
    body: 'Compare before and after, then download a transparent PNG at the working resolution (up to 4096px).',
  },
]

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Private by design',
    body: 'No upload endpoint, no image database, no account. The pixels never leave your browser tab.',
  },
  {
    icon: Zap,
    title: 'GPU when available',
    body: 'Uses WebGPU on supported browsers and falls back to multi-threaded WebAssembly on the CPU.',
  },
  {
    icon: MousePointerClick,
    title: 'No sign-up, no queue',
    body: 'Open the page, drop a photo, download the result. The whole flow takes seconds.',
  },
  {
    icon: Layers,
    title: 'Transparent, not approximated',
    body: 'You get a real alpha channel PNG up to 4096px on the long edge — ready for design tools.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-t border-slate-200/80 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            How it works
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
            Three steps. No server in the middle.
          </h2>
          <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 sm:text-base">
            The first time you use a quality tier, your browser downloads that model once. After
            that it is cached and every result is computed on your own hardware.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-emerald-200 hover:bg-emerald-50/40"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-xs font-semibold tabular-nums tracking-[0.14em] text-slate-300">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-[-0.015em] text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="rounded-2xl border border-slate-200 p-5">
                <Icon className="size-5 text-emerald-600" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">{feature.body}</p>
              </div>
            )
          })}
        </div>

        <div
          id="privacy"
          className="relative mt-16 scroll-mt-24 overflow-hidden rounded-[2rem] bg-slate-900 px-6 py-9 text-white sm:px-10 sm:py-12"
        >
          <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-teal-400/10 blur-3xl" />

          <div className="relative grid gap-9 lg:grid-cols-[1.35fr_1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-200">
                <ShieldCheck className="size-3.5" />
                Privacy by default
              </span>
              <h2 className="mt-4 text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Your photos never leave this tab.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                Cutora is a static website with no upload endpoint. The model runs in a Web Worker
                on your GPU or CPU, and the result is created as a local blob. There is no account,
                no image database, and no server-side history to delete.
              </p>
              <a
                href="/privacy.html"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-300 transition hover:text-emerald-200"
              >
                Read the privacy note
                <ArrowRight className="size-4" />
              </a>
            </div>

            <ul className="grid gap-3 text-sm">
              <li className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <Lock className="size-4 text-emerald-300" />
                No image uploads
              </li>
              <li className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <ShieldCheck className="size-4 text-emerald-300" />
                No analytics scripts
              </li>
              <li className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <Cpu className="size-4 text-emerald-300" />
                Models cached on your device
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
