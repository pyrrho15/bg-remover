'use client'

import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { RemoverCard } from './components/RemoverCard'
import { useRemover } from './hooks/useRemover'

export default function App() {
  const remover = useRemover()

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />

        <section
          id="remover"
          className="scroll-mt-24 overflow-hidden border-t border-[#e7ded3] bg-white py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <p className="font-crafty text-2xl text-emerald-600">your turn</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-4xl">
                Try it on your own photo.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Drop an image. The model runs locally — no uploads, no account.
              </p>
            </div>
            <RemoverCard remover={remover} />
          </div>
        </section>

        <HowItWorks />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
