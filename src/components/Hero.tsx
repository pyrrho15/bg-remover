'use client'

import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

const TRUST = ['No uploads', 'No sign-up', 'Free to use']

export function Hero() {
  const reduceMotion = useReducedMotion()

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-36 sm:pt-32"
    >
      <div className="hero-glow pointer-events-none absolute inset-0 -z-10" />
      <div className="fine-grid pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto grid w-full max-w-[85rem] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="animate-fade-up mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <h1 className="font-crafty text-[2.35rem] font-normal leading-[1.05] tracking-normal text-slate-950 sm:text-5xl lg:text-6xl">
            Remove Background
            <span className="block">in minutes</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl font-sans text-base leading-7 text-slate-500 sm:text-md sm:leading-8 lg:mx-0">
            Drop in a photo. Get a clean, transparent PNG in seconds all on your device, with
            no uploads and no account.
          </p>

          <div className="mt-6 hidden flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:flex lg:justify-start">
            {TRUST.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-600" strokeWidth={2.5} />
                {item}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-emerald-600" />
              GPU-accelerated when available
            </span>
          </div>

          <motion.a
            href="#remover"
            initial="rest"
            animate="rest"
            whileHover={reduceMotion ? undefined : 'hover'}
            whileFocus={reduceMotion ? undefined : 'hover'}
            className="group mt-8 inline-flex items-center gap-3 rounded-full border border-slate-950/70 bg-[#fffdf7] py-1.5 pl-5 pr-2 text-[#30332a] shadow-[0_5px_0_rgb(75_75_63/0.14),0_14px_28px_-16px_rgb(15_23_42/0.35)] transition-transform duration-300  lg:mt-10"
          >
            <span className="font-crafty text-xl leading-none sm:text-sm">
              Remove now
            </span>
            <motion.span
              variants={{
                rest: { rotate: 0 },
                hover: { rotate: 90 },
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="grid size-7 place-items-center rounded-full bg-slate-950 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18)]"
            >
              <ArrowRight className="size-4" />
            </motion.span>
          </motion.a>
        </div>

        <div
          className="animate-fade-up flex justify-center lg:justify-end"
          style={{ animationDelay: '120ms' }}
        >
          <figure className="relative w-full max-w-[440px] -rotate-2 sm:max-w-[500px] lg:max-w-[540px]">
            <div className="rounded-[4px] border border-black/5 bg-[#fffdf8] p-3 shadow-[0_30px_70px_-24px_rgb(15_23_42/0.42)]">
              <div className="overflow-hidden rounded-[2px] bg-slate-100 ring-1 ring-black/5">
                <picture>
                  <source srcSet="/images/hero.webp" type="image/webp" />
                  <img
                    src="/images/hero.png"
                    alt="A cyclist shown before and after having the background removed"
                    className="h-auto w-full"
                    loading="eager"
                    fetchPriority="high"
                    draggable={false}
                  />
                </picture>
              </div>
            </div>

            <span className="tape tape-left" aria-hidden="true" />
            <span className="tape tape-right" aria-hidden="true" />
            <span className="tape tape-bottom" aria-hidden="true" />
          </figure>
        </div>
      </div>
    </section>
  )
}
