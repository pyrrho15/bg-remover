import { Scissors } from 'lucide-react'
import { cn } from '../lib/cn'

interface LogoProps {
  className?: string
  tone?: 'default' | 'light'
}

export function Logo({ className, tone = 'default' }: LogoProps) {
  const light = tone === 'light'

  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'relative grid size-9 place-items-center rounded-xl shadow-[0_4px_14px_-4px_rgb(15_23_42/0.45)]',
          light ? 'bg-white text-slate-950' : 'bg-slate-900 text-white',
        )}
      >
        <Scissors className="size-[18px]" strokeWidth={2.2} />
        <span
          className={cn(
            'absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 bg-emerald-400',
            light ? 'border-slate-950' : 'border-[#fafaf9]',
          )}
        />
      </span>
      <span
        className={cn(
          'text-[1.15rem] font-semibold tracking-[-0.035em]',
          light ? 'text-white' : 'text-slate-900',
        )}
      >
        cutora<span className={light ? 'text-emerald-400' : 'text-emerald-500'}>.</span>
      </span>
    </span>
  )
}
