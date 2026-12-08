interface ProcessingCardProps {
  originalUrl: string
  fileName: string | null
}

export function ProcessingCard({ originalUrl, fileName }: ProcessingCardProps) {
  return (
    <div
      data-testid="processing"
      className="overflow-hidden rounded-[1.4rem] border border-[#dbe7f6] bg-[#e8f1fd]"
    >
      <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden bg-[#e8f1fd] p-4 sm:min-h-[420px]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_10%_8%,#cee3fd_0%,transparent_60%)] opacity-70" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_94%_94%,#f7d2e7_0%,transparent_55%)] opacity-50" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(15,23,42,0.1)_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />

        <div className="relative max-h-[420px] max-w-full overflow-hidden rounded-xl border border-white/60 bg-slate-900 shadow-[0_24px_50px_-28px_rgb(15_23_42/0.55)]">
          <img
            src={originalUrl}
            alt={fileName ?? 'Selected image'}
            className="block max-h-[420px] w-auto max-w-full rounded-xl object-contain"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/70 via-slate-950/45 to-slate-950/75 backdrop-blur-[1.5px]" />
          <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_5px)] opacity-30" />

          <div
            aria-hidden="true"
            className="scanner-sweep pointer-events-none absolute inset-y-0 left-0 z-10 w-[40%]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-emerald-300/35" />
            <span className="absolute inset-y-0 right-0 w-[3px] bg-white/90 shadow-[0_0_20px_5px_rgba(52,211,153,0.75)]" />
            <span className="absolute inset-y-0 right-[7px] w-px bg-emerald-200/60" />
          </div>

          <div className="absolute inset-0 z-20 flex items-center justify-center px-4 text-center">
            <span className="inline-flex items-center gap-2 font-sans text-base font-semibold tracking-[-0.01em] text-white drop-shadow-[0_2px_6px_rgba(2,6,23,0.65)] sm:text-lg">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-soft-pulse" />
              Finding the subject...
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
