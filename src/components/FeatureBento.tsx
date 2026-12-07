import { ColorBlobs } from './ColorBlobs'

interface Feature {
  title: string
  body: string
  color: string
}

const FEATURES: Feature[] = [
  {
    title: 'Private by design',
    body: 'No upload endpoint, no image database, no account. The pixels never leave your browser tab.',
    color: '#CEE3FD',
  },
  {
    title: 'Pick your speed',
    body: 'Fast, Balanced, and Best presets let you choose between quicker results and cleaner edges.',
    color: '#FBEBA5',
  },
  {
    title: 'No sign-up, no queue',
    body: 'Open the page, drop a photo, download the result. The whole flow takes seconds.',
    color: '#F7D2E7',
  },
  {
    title: 'Models cached locally',
    body: 'Your browser keeps the model after the first download, so repeat removals start instantly.',
    color: '#E8F1FD',
  },
  {
    title: 'Works on any device',
    body: 'Phone, tablet, or desktop — the same browser-based flow, with no app to install.',
    color: '#FFFDF8',
  },
]

function BentoCard({ feature, className }: { feature: Feature; className?: string }) {
  return (
    <article
      className={`group relative flex h-full min-h-[320px] flex-col overflow-hidden rounded-[1.5rem] border border-white/70 p-5 shadow-[0_20px_45px_-30px_rgb(15_23_42/0.35)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-6 lg:min-h-0 ${className ?? ''}`}
      style={{ backgroundColor: feature.color }}
    >
      <h3 className="relative z-10 max-w-lg font-crafty text-2xl leading-[1.05] text-slate-900 sm:text-[1.7rem]">
        {feature.title}
      </h3>

      <div
        data-feature-image
        className="relative my-4 min-h-[150px] flex-1 overflow-hidden rounded-2xl border border-dashed border-slate-900/15 bg-white/30"
      />

      <p className="relative z-10 font-sans text-sm leading-6 text-slate-500">{feature.body}</p>
    </article>
  )
}

export function FeatureBento() {
  return (
    <section id="features" className="relative scroll-mt-24 py-16 sm:py-24">
      <ColorBlobs />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="text-center font-crafty text-4xl font-normal leading-tight text-slate-950 sm:text-5xl">
          The little things, handled.
        </h2>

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
