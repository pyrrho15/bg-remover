import { ArrowRight } from 'lucide-react'
import { Logo } from './Logo'

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#fafaf9]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" aria-label="Cutora home" className="rounded-lg">
          <Logo />
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#how-it-works" className="transition-colors hover:text-slate-950">
            How it works
          </a>
          <a href="#privacy" className="transition-colors hover:text-slate-950">
            Privacy
          </a>
          <a href="#faq" className="transition-colors hover:text-slate-950">
            FAQ
          </a>
        </nav>

        <a
          href="#remover"
          className="group inline-flex h-10 items-center gap-2 rounded-full bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-800 sm:px-5"
        >
          <span className="sm:hidden">Remove</span>
          <span className="hidden sm:inline">Remove background</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
    </header>
  )
}
