'use client'

import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { useRemover } from './hooks/useRemover'
import { SAMPLES } from './lib/samples'

export default function App() {
  const remover = useRemover()

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero remover={remover} samples={SAMPLES} />
        <HowItWorks />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
