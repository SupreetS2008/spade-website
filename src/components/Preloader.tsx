import { useEffect, useRef, useState } from 'react'

const ORANGE = '#F73904'
const TOTAL = 2400

function CardBack() {
  return (
    <svg viewBox="0 0 100 140" className="h-full w-full" aria-hidden="true">
      <rect x="1" y="1" width="98" height="138" rx="8" fill="#0B0B0B" stroke="#fff" strokeOpacity=".9" strokeWidth="1.5" />
      <rect x="7" y="7" width="86" height="126" rx="5" fill="none" stroke={ORANGE} strokeWidth="1" />
      <defs>
        <pattern id="pl-lattice" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 5h10M5 0v10" stroke={ORANGE} strokeOpacity=".35" strokeWidth=".8" />
        </pattern>
      </defs>
      <rect x="11" y="11" width="78" height="118" rx="3" fill="url(#pl-lattice)" />
      <path d="M50 52c-9 10-18 15-18 24 0 6 5 10 10 10 3 0 6-2 7-4l-3 12h8l-3-12c1 2 4 4 7 4 5 0 10-4 10-10 0-9-9-14-18-24z" fill="#0B0B0B" stroke={ORANGE} strokeWidth="2" />
    </svg>
  )
}

function CardFace({ rank }: { rank: string }) {
  return (
    <svg viewBox="0 0 100 140" className="h-full w-full" aria-hidden="true">
      <rect x="1" y="1" width="98" height="138" rx="8" fill="#f4efe6" stroke="#0B0B0B" strokeWidth="1" />
      <text x="9" y="22" fontFamily="Playfair Display, serif" fontWeight="700" fontSize="16" fill="#0B0B0B">{rank}</text>
      <text x="9" y="36" fontSize="12" fill={ORANGE}>♠</text>
      <g transform="rotate(180 50 70)">
        <text x="9" y="22" fontFamily="Playfair Display, serif" fontWeight="700" fontSize="16" fill="#0B0B0B">{rank}</text>
        <text x="9" y="36" fontSize="12" fill={ORANGE}>♠</text>
      </g>
      <text x="50" y="86" textAnchor="middle" fontSize="48" fill={ORANGE}>♠</text>
    </svg>
  )
}

const DECK = ['A', 'K', 'Q', 'J', '10', '9', '8']

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [phase, setPhase] = useState<'load' | 'exit'>('load')
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const total = reduce ? 350 : TOTAL

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    setPct(100)
    setPhase('exit')
    window.setTimeout(() => onDoneRef.current(), reduce ? 50 : 800)
  }

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const loadTime = total - (reduce ? 0 : 700)
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / loadTime)
      // ease-out with a little hesitation, like real loading
      const eased = 1 - Math.pow(1 - t, 2.4)
      setPct(Math.round(eased * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else finish()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const exiting = phase === 'exit'
  const letters = ['S', 'P', '♠', 'D', 'E']

  return (
    <div
      className="fixed inset-0 z-[100] select-none"
      onClick={finish}
      role="status"
      aria-live="polite"
      aria-label={`Loading SPADE ${pct}%`}
    >
      <style>{`
        @keyframes pl-riffle-l { 0%,100%{transform:translate(-50%,-50%) translateX(0) rotate(0)} 30%{transform:translate(-50%,-50%) translateX(-70px) rotate(-14deg)} 60%{transform:translate(-50%,-50%) translateX(-8px) rotate(-3deg)} }
        @keyframes pl-riffle-r { 0%,100%{transform:translate(-50%,-50%) translateX(0) rotate(0)} 30%{transform:translate(-50%,-50%) translateX(70px) rotate(14deg)} 60%{transform:translate(-50%,-50%) translateX(8px) rotate(3deg)} }
        @keyframes pl-letter { from{opacity:0; transform:translateY(40%) rotateX(-80deg); filter:blur(8px)} to{opacity:1; transform:none; filter:none} }
        @keyframes pl-flip { 0%,45%{transform:rotateY(0)} 55%,100%{transform:rotateY(180deg)} }
        @keyframes pl-glow { 0%,100%{opacity:.35} 50%{opacity:.8} }
      `}</style>

      {/* two halves that split away on exit */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-ink transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)]"
        style={{ transform: exiting ? 'translateY(-100%)' : 'none' }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-ink transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)]"
        style={{ transform: exiting ? 'translateY(100%)' : 'none' }}
      />
      <div
        className="absolute inset-x-0 top-1/2 h-px bg-spade transition-all duration-500"
        style={{ transform: `scaleX(${exiting ? 1.2 : pct / 100})`, opacity: exiting ? 0 : 1, transformOrigin: 'left' }}
      />

      <div
        className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300"
        style={{ opacity: exiting ? 0 : 1 }}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-[40%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-spade blur-[120px]"
          style={{ animation: 'pl-glow 2s ease-in-out infinite', opacity: 0.35 }}
        />

        {/* riffle-shuffling deck */}
        <div className="relative mb-12 h-[140px] w-[100px]" style={{ perspective: 800 }}>
          {DECK.map((r, i) => {
            const left = i % 2 === 0
            return (
              <div
                key={r}
                className="absolute left-1/2 top-1/2 h-[140px] w-[100px] drop-shadow-[0_10px_20px_rgba(0,0,0,.6)]"
                style={{
                  zIndex: i,
                  transform: 'translate(-50%,-50%)',
                  marginTop: -i * 1.2,
                  animation: reduce
                    ? undefined
                    : `${left ? 'pl-riffle-l' : 'pl-riffle-r'} 1.1s cubic-bezier(.65,0,.35,1) ${i * 0.06}s infinite`,
                }}
              >
                <div
                  className="relative h-full w-full"
                  style={{
                    transformStyle: 'preserve-3d',
                    animation: reduce || i !== DECK.length - 1 ? undefined : 'pl-flip 2.2s ease-in-out infinite',
                  }}
                >
                  <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
                    <CardBack />
                  </div>
                  <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <CardFace rank={r} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* assembling wordmark */}
        <div className="flex items-end gap-1 font-display text-6xl font-medium tracking-tight text-white sm:text-7xl" style={{ perspective: 600 }}>
          {letters.map((l, i) => (
            <span
              key={i}
              className="inline-block"
              style={{ animation: reduce ? undefined : `pl-letter .7s cubic-bezier(.2,.8,.2,1) ${0.15 + i * 0.12}s both` }}
            >
              {l === '♠' ? (
                <img
                  src={`${import.meta.env.BASE_URL}brand/spade_mark_transparent.png`}
                  alt=""
                  className="mx-0.5 inline-block h-[0.95em] w-auto translate-y-[0.06em]"
                  draggable={false}
                />
              ) : (
                l
              )}
            </span>
          ))}
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.35em] text-white/50">
          Student Project Association for Developing Engineers
        </p>
        <div className="absolute bottom-8 right-6 font-mono text-5xl tabular-nums text-white sm:right-10 sm:text-7xl">
          {String(pct).padStart(2, '0')}
          <span className="text-spade">%</span>
        </div>
      </div>
    </div>
  )
}
