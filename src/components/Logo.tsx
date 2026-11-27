import { Scissors } from 'lucide-react'
import { cn } from '../lib/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="relative grid size-9 place-items-center rounded-xl bg-slate-900 text-white shadow-[0_4px_14px_-4px_rgb(15_23_42/0.45)]">
        <Scissors className="size-[18px]" strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[#fafaf9] bg-emerald-400" />
      </span>
      <span className="text-[1.15rem] font-semibold tracking-[-0.035em] text-slate-900">
        cutora<span className="text-emerald-500">.</span>
      </span>
    </span>
  )
}
