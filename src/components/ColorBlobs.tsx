import { cn } from '../lib/cn'

/**
 * Shared decorative color wash used by the hero, remover, and steps sections.
 * The blobs stay away from the top and bottom edges so their blur does not
 * create a visible cut where one section ends and the next begins.
 */
export function ColorBlobs({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div className="absolute left-[14%] top-[26%] size-56 rounded-full bg-[#CEE3FD] opacity-80 blur-[80px] sm:size-72 sm:blur-[100px]" />
      <div className="absolute right-[12%] top-[48%] size-64 rounded-full bg-[#FBEBA5] opacity-80 blur-[90px] sm:size-80 sm:blur-[110px]" />
      <div className="absolute bottom-[26%] left-[36%] size-56 rounded-full bg-[#F7D2E7] opacity-80 blur-[80px] sm:size-72 sm:blur-[100px]" />
    </div>
  )
}
