import { Logo } from './Logo'

export function Header() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-3 sm:top-6">
      <div className="pointer-events-auto flex w-full max-w-3xl flex-col justify-between gap-2 rounded-[1.75rem] border border-[#e7ded3] bg-white py-2 pl-7 pr-6 shadow-[0_18px_40px_-28px_rgb(15_23_42/0.35)] sm:h-16 sm:flex-row sm:items-center sm:gap-4 sm:rounded-full sm:py-0 sm:pl-5 sm:pr-8">
        <div className="flex items-center justify-between">
          <a href="#top" aria-label="Picxel home" className="rounded-full">
            <Logo />
          </a>
        </div>

        <nav
          aria-label="Primary"
          className="grid grid-cols-2 gap-x-6 gap-y-1 font-crafty text-xl leading-none text-slate-900 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-x-6 sm:text-[16px]"
        >
          <a href="#remover" className="whitespace-nowrap transition hover:text-slate-950">
            Remove
          </a>
          <a href="#how-it-works" className="whitespace-nowrap transition hover:text-slate-950">
            How it works
          </a>
          <a href="#features" className="whitespace-nowrap transition hover:text-slate-950">
            Features
          </a>
          <a href="#faq" className="whitespace-nowrap transition hover:text-slate-950">
            FAQ
          </a>
        </nav>
      </div>
    </header>
  )
}
