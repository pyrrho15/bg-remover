import { Logo } from './Logo'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr] md:py-16">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Remove backgrounds from photos without sending them anywhere. Cutora runs entirely in
            your browser.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            No uploads. No account. No image storage.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Product
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>
              <a className="transition hover:text-slate-950" href="#remover">
                Remove background
              </a>
            </li>
            <li>
              <a className="transition hover:text-slate-950" href="#how-it-works">
                How it works
              </a>
            </li>
            <li>
              <a className="transition hover:text-slate-950" href="#faq">
                FAQ
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Legal
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>
              <a className="transition hover:text-slate-950" href="/privacy.html">
                Privacy
              </a>
            </li>
            <li>
              <a className="transition hover:text-slate-950" href="/terms.html">
                Terms
              </a>
            </li>
            <li>
              <a className="transition hover:text-slate-950" href="/licenses.html">
                Licenses
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {year} Cutora. All rights reserved.</p>
          <p>Built to run locally, on the open web.</p>
        </div>
      </div>
    </footer>
  )
}
