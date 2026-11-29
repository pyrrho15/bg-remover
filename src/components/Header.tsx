import { ShieldCheck } from 'lucide-react'
import { Logo } from './Logo'

export function Header() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6">
      <div className="glass-pill pointer-events-auto flex h-14 w-full max-w-3xl items-center gap-3 rounded-full px-3 backdrop-blur-2xl backdrop-saturate-150 sm:h-16 sm:gap-4 sm:px-5">
        <a href="#top" aria-label="Cutora home" className="rounded-full">
          <Logo tone="light" />
        </a>

        <span className="hidden h-5 w-px shrink-0 bg-white/15 sm:block" />

        <nav className="ml-auto flex items-center gap-0.5 text-[12px] font-medium text-white/65 sm:ml-0 sm:text-sm">
          <a
            href="#how-it-works"
            className="hidden rounded-full px-3 py-2 transition hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            How it works
          </a>
          <a
            href="#privacy"
            className="rounded-full px-2.5 py-2 transition hover:bg-white/10 hover:text-white sm:px-3"
          >
            Privacy
          </a>
          <a
            href="#faq"
            className="rounded-full px-2.5 py-2 transition hover:bg-white/10 hover:text-white sm:px-3"
          >
            FAQ
          </a>
        </nav>

        <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/65 sm:inline-flex">
          <ShieldCheck className="size-3.5 text-emerald-300" />
          100% local
        </span>
      </div>
    </header>
  )
}
