'use client'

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
import { motion, useReducedMotion } from 'motion/react'

const STEPS = [
  {
    number: '01',
    icon: ImagePlus,
    title: 'Drop in an image',
    body: 'Choose a JPG, PNG, or WebP — or paste one straight from your clipboard. Up to 10 MB.',
    color: '#CEE3FD',
  },
  {
    number: '02',
    icon: WandSparkles,
    title: 'The model finds the subject',
    body: 'A segmentation model runs locally in a Web Worker, separating the foreground from the background.',
    color: '#F7D2E7',
  },
  {
    number: '03',
    icon: Download,
    title: 'Download a clean PNG',
    body: 'Compare before and after, then download a transparent PNG at the working resolution (up to 4096px).',
    color: '#FBEBA5',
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

type Step = (typeof STEPS)[number]

function Clothespin() {
  return (
    <svg
      width="34"
      height="52"
      viewBox="0 0 34 52"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_3px_2px_rgba(15,23,42,0.2)]"
    >
      <rect x="7" y="2" width="20" height="48" rx="6" fill="#D9B98C" stroke="#A97C50" strokeWidth="1.5" />
      <rect x="13" y="8" width="8" height="29" rx="4" fill="#F4E4C8" />
      <rect x="10" y="36" width="14" height="9" rx="4.5" fill="#C9A572" />
      <circle cx="17" cy="28" r="3" fill="#9CA3AF" stroke="#6B7280" />
    </svg>
  )
}

function StepCard({
  step,
  index,
  reduceMotion,
}: {
  step: Step
  index: number
  reduceMotion: boolean
}) {
  const Icon = step.icon

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="absolute -top-10 left-1/2 z-30 -translate-x-1/2 -rotate-2">
        <Clothespin />
      </div>

      <motion.article
        initial={{ rotate: 0 }}
        animate={reduceMotion ? { rotate: 0 } : { rotate: [-1.1, 1.1, -1.1] }}
        transition={{
          duration: 7 + index * 1.2,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: index * 0.7,
        }}
        style={{ backgroundColor: step.color, transformOrigin: '50% 0%' }}
        className="relative flex h-[460px] flex-col overflow-hidden rounded-[1.1rem] border border-white/70 shadow-[0_24px_45px_-24px_rgb(15_23_42/0.45)] before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(145deg,rgba(255,255,255,.5),transparent_45%,rgba(15,23,42,.06))] after:pointer-events-none after:absolute after:inset-2 after:z-20 after:rounded-[0.9rem] after:border after:border-dashed after:border-white/45"
      >
        <div className="relative z-10 flex h-[20%] flex-col justify-center border-b border-black/5 bg-white/15 px-5 pb-2 pt-5">
          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-700/60">
            Step {step.number}
          </span>
          <h3 className="mt-1 font-crafty text-xl leading-tight text-slate-900 sm:text-2xl">
            {step.title}
          </h3>
        </div>

        <div className="relative z-10 flex-1 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,.55),transparent_58%)]" />

          <div className="absolute inset-0 flex items-center justify-center pb-20">
            <span className="grid size-28 place-items-center rounded-full border border-white/70 bg-white/30 text-slate-900/55 shadow-[inset_0_1px_0_rgba(255,255,255,.55)] backdrop-blur-[2px]">
              <Icon className="size-12" strokeWidth={1.25} />
            </span>
          </div>

          <p className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#fffdf8] via-[#fffdf8]/95 to-transparent px-5 pb-5 pt-20 font-sans text-sm leading-6 text-slate-700">
            {step.body}
          </p>
        </div>
      </motion.article>
    </div>
  )
}

export function HowItWorks() {
  const reduceMotion = useReducedMotion()

  return (
    <section id="how-it-works" className="scroll-mt-24 overflow-x-clip py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-crafty text-4xl font-normal leading-tight text-slate-950 sm:text-[3rem]">
            Three simple steps
          </h2>
        </div>

        <div className="relative left-1/2 mb-20 mt-14 w-screen -translate-x-1/2 sm:mt-16">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-0 hidden h-28 w-full lg:block"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <g className="rope-sway">
              <path
                d="M -40 28 C 160 92 300 78 600 48 C 900 18 1040 92 1240 28"
                fill="none"
                stroke="#B98B5E"
                strokeWidth="4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M -40 28 C 160 92 300 78 600 48 C 900 18 1040 92 1240 28"
                fill="none"
                stroke="#E7CDAA"
                strokeWidth="1.5"
                strokeDasharray="3 6"
                strokeLinecap="round"
                opacity="0.85"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-0 h-full w-12 -translate-x-1/2 lg:hidden"
            viewBox="0 0 40 1200"
            preserveAspectRatio="none"
          >
            <g className="rope-sway">
              <path
                d="M20 0 C 4 150 36 300 20 450 C 4 600 36 750 20 900 C 4 1050 36 1150 20 1200"
                fill="none"
                stroke="#B98B5E"
                strokeWidth="4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M20 0 C 4 150 36 300 20 450 C 4 600 36 750 20 900 C 4 1050 36 1150 20 1200"
                fill="none"
                stroke="#E7CDAA"
                strokeWidth="1.5"
                strokeDasharray="3 6"
                strokeLinecap="round"
                opacity="0.85"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 pt-16 sm:px-8 lg:grid-cols-3 lg:gap-7">
            {STEPS.map((step, index) => (
              <StepCard
                key={step.number}
                step={step}
                index={index}
                reduceMotion={Boolean(reduceMotion)}
              />
            ))}
          </div>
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
                Picxel is a static website with no upload endpoint. The model runs in a Web Worker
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
