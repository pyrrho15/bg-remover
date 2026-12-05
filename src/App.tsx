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
          className="scroll-mt-24 flex min-h-screen flex-col justify-center overflow-hidden border-t border-[#e7ded3] bg-white py-16 sm:py-24"
        >
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <h2 className="font-crafty text-[2.35rem] font-normal leading-[1.05] tracking-normal text-slate-950 sm:text-5xl lg:text-6xl">
                Your turn, try it
              </h2>
              <p className="mx-auto mt-4 max-w-xl font-sans text-base leading-7 text-slate-500 sm:mt-6 sm:text-md sm:leading-8">
                Drop your image and see the magic.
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
