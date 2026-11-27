import { ChevronDown } from 'lucide-react'

const ITEMS = [
  {
    q: 'Are my images uploaded anywhere?',
    a: 'No. Cutora is a static site with no upload endpoint. Your image is decoded in the browser, processed in a Web Worker, and turned into a local blob. The image file never leaves your device.',
  },
  {
    q: 'Is Cutora free to use?',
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

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 border-t border-slate-200/80 bg-[#fafaf9] py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">FAQ</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl">
            Questions, answered.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
            Everything runs locally, so most of the answers are about what your browser downloads
            and how to get the best cutout.
          </p>
          <a
            href="/privacy.html"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900"
          >
            Read the full privacy note
          </a>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {ITEMS.map((item) => (
            <details key={item.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-medium text-slate-900 [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="max-w-2xl pb-5 pr-8 text-sm leading-6 text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
