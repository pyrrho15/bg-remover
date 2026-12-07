'use client'

import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

const ITEMS = [
  {
    q: 'Are my images uploaded anywhere?',
    a: 'No. Picxel is a static site with no upload endpoint. Your image is decoded in the browser, processed in a Web Worker, and turned into a local blob. The image file never leaves your device.',
  },
  {
    q: 'Is Picxel free to use?',
    a: 'Yes — you can remove backgrounds and download transparent PNGs without creating an account. The quality models are downloaded by your browser and cached locally, so there is no per-image server cost.',
  },
  {
    q: 'Which image formats and sizes can I use?',
    a: 'JPG, PNG, and WebP up to 10 MB. Images with a long edge above 4096px are scaled down before processing so phone browsers do not run out of canvas memory.',
  },
  {
    q: 'Which quality should I choose?',
    a: 'Fast is a 4 MB model and gives an almost instant preview. Balanced is a 42 MB model with cleaner general-purpose edges. Best is a 209 MB model for fine hair and detail; it is much faster with WebGPU and can be slow on a CPU.',
  },
  {
    q: 'Why is the Best model such a large download?',
    a: 'The model runs on your machine, so the weights have to reach your browser once. It is stored in Cache Storage after the first download. If you are on a metered connection or an older phone, Fast or Balanced is the better choice.',
  },
  {
    q: 'Does it work on a phone?',
    a: 'Yes. Fast and Balanced are the most comfortable on mobile. Best may be slow or run out of memory on older devices, especially without WebGPU. Everything still stays on the device.',
  },
  {
    q: 'Can I use the results commercially?',
    a: 'You own the images you process. The app uses permissively licensed models (Apache-2.0 and MIT), so the outputs are not restricted by a non-commercial model licence. See the licences page for details.',
  },
  {
    q: 'What happens if it cannot find a subject?',
    a: 'You will get a clear error instead of a blank PNG. Try a photo with a clearer foreground subject, or switch to a higher-quality model. Very low-contrast images are the hardest case.',
  },
]

function FaqItem({
  item,
  index,
  isOpen,
  onToggle,
  reduceMotion,
}: {
  item: (typeof ITEMS)[number]
  index: number
  isOpen: boolean
  onToggle: () => void
  reduceMotion: boolean
}) {
  const panelId = `faq-panel-${index}`

  return (
    <div className="py-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg py-4 text-left font-sans text-base font-medium text-slate-900 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        {item.q}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 280, damping: 22, mass: 0.7 }
          }
          className="grid size-7 shrink-0 place-items-center rounded-full border border-slate-200 bg-white/60 text-slate-500"
        >
          <ChevronDown className="size-4" strokeWidth={1.75} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            key="content"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
            }
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-5 pr-8 font-sans text-base leading-7 text-slate-500">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const reduceMotion = Boolean(useReducedMotion())

  return (
    <section id="faq" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="font-crafty text-4xl font-normal leading-tight text-slate-950 sm:text-5xl">
            Questions, answered.
          </h2>
          <p className="mt-4 max-w-sm font-sans text-base leading-7 text-slate-500">
            Everything runs locally, so most of the answers are about what your browser downloads
            and how to get the best cutout.
          </p>
          <a
            href="/privacy.html"
            className="mt-5 inline-flex items-center gap-2 font-sans text-sm font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900"
          >
            Read the full privacy note
          </a>
        </div>

        <div className="divide-y divide-slate-300 border-y border-slate-300">
          {ITEMS.map((item, index) => (
            <FaqItem
              key={item.q}
              item={item}
              index={index}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
