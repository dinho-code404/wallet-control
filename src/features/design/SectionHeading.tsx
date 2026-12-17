interface SectionHeadingProps {
  index: string
  title: string
  body?: string
}

export function SectionHeading({ index, title, body }: SectionHeadingProps) {
  return (
    <header className="mb-7 max-w-2xl">
      <div className="flex items-center gap-3 font-display text-[11px] font-semibold tracking-[0.3em] text-ink-faint">
        <span>{index}</span>
        <span className="h-px w-10 bg-gradient-to-r from-white/30 to-transparent" aria-hidden="true" />
      </div>
      <h2 className="mt-3 font-display text-[clamp(1.6rem,3vw,2.15rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
        {title}
      </h2>
      {body && <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{body}</p>}
    </header>
  )
}
