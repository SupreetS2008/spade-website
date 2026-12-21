import { useEffect, useId, useRef } from 'react'

type Props = {
  items: string[]
  /** base speed in SVG units per second */
  speed?: number
  className?: string
  /** render the second, outlined band running the other way */
  doubleBand?: boolean
}

const W = 1600
const H = 340
const COPIES = 6

const lenisVelocity = (): number | undefined =>
  window.spadeLenis?.velocity

const wrap = (v: number, m: number) => -(((v % m) + m) % m)

function pathFor(y: number, bend: number) {
  // A gentle S curve; `bend` pushes the control points apart
  return `M -200 ${y} C ${W * 0.3} ${y - bend}, ${W * 0.7} ${y + bend}, ${W + 200} ${y}`
}

function Words({ items, outline }: { items: string[]; outline?: boolean }) {
  let wordIdx = 0
  return (
    <>
      {items.map((w, i) => {
        const isSuit = w.trim() === '♠'
        const orange = isSuit || wordIdx++ % 2 === 1
        const fill = outline ? 'transparent' : orange ? '#F73904' : '#ffffff'
        const stroke = outline ? (orange ? '#F73904' : '#ffffff') : 'none'
        return (
          <tspan key={i} fill={fill} stroke={stroke} strokeWidth={outline ? 1.4 : 0}>
            {` ${w} `}
          </tspan>
        )
      })}
    </>
  )
}

export default function BendingMarquee({ items, speed = 90, className = '', doubleBand = true }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const pathA = useRef<SVGPathElement>(null)
  const pathB = useRef<SVGPathElement>(null)
  const textA = useRef<SVGTextPathElement>(null)
  const textB = useRef<SVGTextPathElement>(null)
  const measureA = useRef<SVGTextElement>(null)
  const measureB = useRef<SVGTextElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let copyA = measureA.current?.getComputedTextLength() || 1200
    let copyB = measureB.current?.getComputedTextLength() || 1200
    const remeasure = () => {
      copyA = measureA.current?.getComputedTextLength() || copyA
      copyB = measureB.current?.getComputedTextLength() || copyB
    }
    // fonts may load after mount
    document.fonts?.ready.then(remeasure).catch(() => {})

    let raf = 0
    let last = performance.now()
    let pos = 0
    let dir = 1
    let bend = 0
    let bendV = 0
    let lastScroll = window.scrollY
    let visible = true

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    if (rootRef.current) io.observe(rootRef.current)

    const apply = () => {
      pathA.current?.setAttribute('d', pathFor(H * 0.36, bend))
      pathB.current?.setAttribute('d', pathFor(H * 0.74, -bend * 0.8))
      const offA = wrap(pos, copyA)
      const offB = wrap(-pos * 0.8, copyB)
      textA.current?.setAttribute('startOffset', String(offA))
      textB.current?.setAttribute('startOffset', String(offB))
    }

    function tick(now: number) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // scroll velocity: prefer Lenis, else derive from scroll delta
      const y = window.scrollY
      let vel = lenisVelocity()
      if (typeof vel !== 'number' || Number.isNaN(vel)) vel = (y - lastScroll) / Math.max(dt, 1 / 120) / 60
      lastScroll = y
      if (Math.abs(vel) > 0.3) dir = vel > 0 ? 1 : -1

      const target = Math.max(-220, Math.min(220, vel * 9))
      // spring bend toward target (springs back to 0 when scrolling stops)
      const acc = (target - bend) * 120 - bendV * 14
      bendV += acc * dt
      bend += bendV * dt

      pos += dir * (speed + Math.min(600, Math.abs(vel) * 40)) * dt
      apply()
      if (visible) raf = requestAnimationFrame(tick)
    }

    if (reduce) {
      apply()
    } else {
      raf = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [speed])

  const repeated = Array.from({ length: COPIES }, () => items).flat()

  return (
    <div
      ref={rootRef}
      className={`relative w-full select-none overflow-hidden ${className}`}
      aria-label={items.filter((w) => w.trim() !== '♠').join(', ')}
      role="img"
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-[140%] -translate-x-[14%] md:w-full md:translate-x-0" aria-hidden="true">
        <defs>
          <path id={`bm-a-${uid}`} ref={pathA} d={pathFor(H * 0.36, 0)} />
          <path id={`bm-b-${uid}`} ref={pathB} d={pathFor(H * 0.74, 0)} />
        </defs>
        {/* hidden measuring copies: width of one repetition of items */}
        <text ref={measureA} x={-9999} y={-9999} className="font-display" fontSize={96} fontWeight={800} opacity={0}>
          <Words items={items} />
        </text>
        <text ref={measureB} x={-9999} y={-9999} className="font-sans" fontSize={64} fontWeight={700} opacity={0}>
          <Words items={items} outline />
        </text>

        <text className="font-display" fontSize={96} fontWeight={800} letterSpacing={2} dominantBaseline="middle">
          <textPath ref={textA} href={`#bm-a-${uid}`}>
            <Words items={repeated} />
          </textPath>
        </text>
        {doubleBand && (
          <text className="font-sans" fontSize={64} fontWeight={700} letterSpacing={6} dominantBaseline="middle">
            <textPath ref={textB} href={`#bm-b-${uid}`}>
              <Words items={repeated} outline />
            </textPath>
          </text>
        )}
      </svg>
    </div>
  )
}
