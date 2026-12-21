import { useEffect, useRef, useState } from 'react'

export type SpreadCard = { rank: string; suit: string; title: string; text: string }

type Props = { cards: SpreadCard[]; className?: string }

const useIsMobile = () => {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return mobile
}

function Corner({ rank, suit, flip }: { rank: string; suit: string; flip?: boolean }) {
  return (
    <div
      className={`absolute flex flex-col items-center leading-none text-spade ${flip ? 'bottom-3 right-3 rotate-180' : 'left-3 top-3'}`}
    >
      <span className="font-display text-2xl font-bold">{rank}</span>
      <span className="text-lg">{suit}</span>
    </div>
  )
}

function CardFace({ card, index, active }: { card: SpreadCard; index: number; active: boolean }) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-2xl border bg-gradient-to-br from-ink-3 via-ink-2 to-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)] transition-colors duration-300 ${
        active ? 'border-spade' : 'border-white/15'
      }`}
    >
      {/* inner frame */}
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-white/10" />
      <Corner rank={card.rank} suit={card.suit} />
      <Corner rank={card.rank} suit={card.suit} flip />

      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
          Step {String(index + 1).padStart(2, '0')}
        </span>
        <span
          className={`my-2 text-6xl text-spade transition-transform duration-500 ${active ? 'scale-75' : ''}`}
          style={{ textShadow: '0 0 30px rgba(247,57,4,.45)' }}
          aria-hidden="true"
        >
          {card.suit}
        </span>
        <h3 className="font-display text-2xl font-bold text-white">{card.title}</h3>
        <p
          className={`overflow-hidden text-sm leading-snug text-white/70 transition-all duration-500 ${
            active ? 'mt-3 max-h-40 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          {card.text}
        </p>
      </div>
    </div>
  )
}

export default function CardSpread({ cards, className = '' }: Props) {
  const mobile = useIsMobile()
  const rootRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [active, setActive] = useState<number | null>(null)

  // scroll-linked fan-out progress: 0 when the deck enters the bottom, 1 by the middle of the viewport
  useEffect(() => {
    if (mobile) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (reduce) {
      setProgress(1)
      return
    }
    let raf = 0
    const measure = () => {
      raf = 0
      const el = rootRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = (vh - r.top) / (vh * 0.75)
      setProgress(Math.max(0, Math.min(1, p)))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [mobile])

  if (mobile) {
    return (
      <div className={`-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-6 ${className}`}>
        {cards.map((c, i) => (
          <button
            key={c.title}
            type="button"
            onClick={() => setActive(active === i ? null : i)}
            className="aspect-[63/88] w-[68vw] max-w-[260px] shrink-0 snap-center text-left"
            aria-expanded={active === i}
          >
            <CardFace card={c} index={i} active={active === i} />
          </button>
        ))}
      </div>
    )
  }

  const n = cards.length
  const mid = (n - 1) / 2
  // ease the progress so the fan "snaps" open
  const e = 1 - Math.pow(1 - progress, 3)

  return (
    <div
      ref={rootRef}
      className={`relative mx-auto h-[520px] w-full max-w-5xl ${className}`}
      onMouseLeave={() => setHover(null)}
    >
      {cards.map((c, i) => {
        const off = i - mid
        const isActive = active === i
        const isHover = hover === i && !isActive
        const angle = isActive ? 0 : off * 14 * e * (isHover ? 0.55 : 1)
        const x = isActive ? 0 : off * 150 * e
        const y = isActive ? -70 : Math.abs(off) * 18 * e - (isHover ? 46 : 0)
        const scale = isActive ? 1.18 : isHover ? 1.05 : 1
        const z = isActive ? 50 : isHover ? 40 : 10 + i
        // slight stack offset while still collapsed
        const stack = (1 - e) * i * -3
        return (
          <button
            key={c.title}
            type="button"
            aria-expanded={isActive}
            aria-label={`${c.rank} of spades — ${c.title}`}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onClick={() => setActive(isActive ? null : i)}
            className="absolute bottom-6 left-1/2 h-[336px] w-[240px] cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-spade rounded-2xl"
            style={{
              marginLeft: -120,
              transformOrigin: '50% 120%',
              transform: `translate(${x}px, ${y + stack}px) rotate(${angle}deg) scale(${scale})`,
              transition: 'transform 600ms cubic-bezier(.2,.8,.2,1)',
              zIndex: z,
            }}
          >
            <CardFace card={c} index={i} active={isActive} />
          </button>
        )
      })}
      <p className="pointer-events-none absolute bottom-0 left-0 right-0 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">
        {active === null ? 'Click a card to turn it over' : 'Click again to return it to the hand'}
      </p>
    </div>
  )
}
