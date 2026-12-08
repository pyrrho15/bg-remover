'use client'

import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Logo } from './Logo'

const NAV_ITEMS = [
  { href: '#remover', label: 'Remove' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#faq', label: 'FAQ' },
]

const MENU_ID = 'primary-menu'

function scrollToSection(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (!href.startsWith('#')) return

  const target = document.getElementById(href.slice(1))
  if (!target) return

  event.preventDefault()

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.setTimeout(() => {
    target.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }, 0)

  history.replaceState(null, '', window.location.pathname + window.location.search)
}

export function Header() {
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  useEffect(() => {
    const query = window.matchMedia('(min-width: 640px)')
    const onChange = () => {
      if (query.matches) setOpen(false)
    }

    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-3 sm:top-6">
      <div
        ref={containerRef}
        className="pointer-events-auto w-full max-w-3xl overflow-hidden rounded-[1.75rem] border border-[#e7ded3] bg-white shadow-[0_18px_40px_-28px_rgb(15_23_42/0.35)] sm:rounded-full"
      >
        <div className="flex items-center justify-between gap-3 py-2.5 pl-4 pr-3 sm:h-16 sm:py-0 sm:pl-5 sm:pr-8">
          <a
            href="#top"
            aria-label="Picxel home"
            onClick={(event) => {
              scrollToSection(event, '#top')
              setOpen(false)
            }}
            className="rounded-full"
          >
            <Logo />
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 font-crafty text-[16px] leading-none text-slate-900 sm:flex"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => scrollToSection(event, item.href)}
                className="whitespace-nowrap transition hover:text-slate-950"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e7ded3] bg-[#fffdf8] text-slate-900 transition hover:bg-white sm:hidden"
          >
            {open ? (
              <X className="size-5" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Menu className="size-5" strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
              }
              className="overflow-hidden sm:hidden"
            >
              <nav
                id={MENU_ID}
                aria-label="Mobile"
                className="grid gap-1 border-t border-[#e7ded3]/70 px-3 pb-3 pt-2"
              >
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(event) => {
                      scrollToSection(event, item.href)
                      setOpen(false)
                    }}
                    className="rounded-xl px-3 py-2.5 font-crafty text-xl leading-none text-slate-900 transition hover:bg-[#fffdf8]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
