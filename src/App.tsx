'use client'

import { ColorBlobs } from './components/ColorBlobs'
import { Faq } from './components/Faq'
import { FeatureBento } from './components/FeatureBento'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { RemoverCard } from './components/RemoverCard'
import { useRemover } from './hooks/useRemover'

export default function App() {
  const remover = useRemover()

  return (
    <div className="relative min-h-screen">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="picxel-grid" width="88" height="88" patternUnits="userSpaceOnUse">
            <path
              d="M 88 0 H 0 V 88"
              fill="none"
              stroke="rgba(15, 23, 42, 0.08)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#picxel-grid)" />
      </svg>

      <Header />
      <main className="relative z-10">
        <Hero />

        <section
          id="remover"
          className="relative scroll-mt-24 flex min-h-screen flex-col justify-center overflow-hidden py-16 sm:py-24"
        >
          <ColorBlobs />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <h2 className="font-crafty text-[2.35rem] mb-20 font-normal leading-[1.05] tracking-normal text-slate-950 sm:text-5xl lg:text-[3rem]">
                Your turn, try it
              </h2>
            </div>
            <RemoverCard remover={remover} />
          </div>
        </section>

        <HowItWorks />
        <FeatureBento />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
