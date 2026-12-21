import { club, nav } from '../lib/content'
import { SpadeOutline } from './Hero'

const go = (target: number | string) => {
  const lenis = window.spadeLenis
  if (lenis?.scrollTo) lenis.scrollTo(target)
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink/80 px-6 pb-8 pt-16">
      <div className="mx-auto max-w-6xl">
        <div className="group select-none text-center" aria-hidden>
          <div className="font-display text-[22vw] leading-[.85] tracking-[0.02em] text-transparent transition-colors duration-700 [-webkit-text-stroke:1.5px_rgba(247,57,4,.7)] group-hover:text-spade lg:text-[18vw]">
            SP<SpadeOutline className="mx-[0.02em] inline-block h-[0.9em] w-[0.7em] align-baseline" strokeWidth={3} glow={false} />DE
          </div>
        </div>

        <nav className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="text-white/70 transition hover:text-spade">
              {n.label}
            </a>
          ))}
          <a href={club.discord} target="_blank" rel="noopener noreferrer" className="text-white/70 transition hover:text-spade">
            Discord ↗
          </a>
        </nav>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <span>
            © 2026 {club.short} · {club.long} · {club.school}
          </span>
          <button
            onClick={() => go(0)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-white/70 transition hover:border-spade hover:text-spade"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
