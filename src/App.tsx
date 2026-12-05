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
    <div className="page-grid-bg min-h-screen">
      <Header />
      <main>
        <Hero />

        <section
          id="remover"
          className="relative scroll-mt-24 flex min-h-screen flex-col justify-center overflow-hidden border-t border-[#e7ded3] py-16 sm:py-24"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute left-[2%] top-[10%] size-64 rounded-full bg-[#CEE3FD] opacity-60 blur-[100px]" />
            <div className="absolute right-[4%] top-[44%] size-72 rounded-full bg-[#FBEBA5] opacity-60 blur-[110px]" />
            <div className="absolute bottom-[5%] left-[36%] size-60 rounded-full bg-[#F7D2E7] opacity-60 blur-[100px]" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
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
