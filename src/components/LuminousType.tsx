import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type Props = {
  text: string
  className?: string
  /** Glow colour. Defaults to SPADE orange. */
  color?: string
  /** Replace the character at an index with a custom node (e.g. an SVG spade). */
  replace?: Record<number, ReactNode>
  /** Start the neon flicker-on. Defaults to true. */
  active?: boolean
  /** Radius of the light source in px. */
  radius?: number
}

const STYLE_ID = 'luminous-type-kf'
const BLOOM_PAD = 120
const KEYFRAMES = `
@keyframes lt-flicker {
  0% { opacity: 0 } 8% { opacity: .85 } 11% { opacity: .1 } 18% { opacity: .9 }
  21% { opacity: .25 } 34% { opacity: 1 } 37% { opacity: .55 } 46% { opacity: 1 } 100% { opacity: 1 }
}
.lt-char { display: inline-block; opacity: 0; }
.lt-on .lt-char { animation: lt-flicker 1.3s steps(1, end) forwards; }
@media (prefers-reduced-motion: reduce) { .lt-char { opacity: 1 !important; animation: none !important; } }
`

function ensureKeyframes() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.textContent = KEYFRAMES
  document.head.appendChild(el)
}

/**
 * Original "luminous type": big display text lit by a light source that follows the
 * pointer (background-clip:text radial gradient + a blurred orange bloom layer masked to
 * the same light). With no pointer nearby the light drifts across the letters on its own.
 */
export default function LuminousType({ text, className = '', color = '#F73904', replace, active = true, radius = 260 }: Props) {
  const rootRef = useRef<HTMLSpanElement>(null)

  useEffect(ensureKeyframes, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const pointer = { x: 0, y: 0, inside: false, lastMove: 0 }
    const cur = { x: -9999, y: 0 }
    let raf = 0
    let visible = true

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      const pad = 160
      const inside = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad
      pointer.inside = inside
      if (inside) {
        pointer.x = e.clientX - r.left
        pointer.y = e.clientY - r.top
        pointer.lastMove = performance.now()
      }
    }

    const tick = (now: number) => {
      raf = 0
      const r = root.getBoundingClientRect()
      let tx: number
      let ty: number
      const recent = pointer.inside && now - pointer.lastMove < 2500
      if (recent && !reduce) {
        tx = pointer.x
        ty = pointer.y
      } else {
        const t = now / 1000
        tx = (0.5 + Math.sin(t * 0.45) * 0.55) * r.width
        ty = (0.45 + Math.sin(t * 0.8 + 1) * 0.25) * r.height
      }
      if (cur.x < -9000) {
        cur.x = tx
        cur.y = ty
      }
      cur.x += (tx - cur.x) * 0.12
      cur.y += (ty - cur.y) * 0.12
      root.style.setProperty('--lt-x', `${cur.x.toFixed(1)}px`)
      root.style.setProperty('--lt-y', `${cur.y.toFixed(1)}px`)
      if (visible && !reduce) raf = requestAnimationFrame(tick)
    }

    const measure = () => {
      const rr = root.getBoundingClientRect()
      root.querySelectorAll<HTMLElement>('.lt-face').forEach((el) => {
        const b = el.getBoundingClientRect()
        el.style.setProperty('--ox', `${(b.left - rr.left).toFixed(1)}px`)
        el.style.setProperty('--oy', `${(b.top - rr.top).toFixed(1)}px`)
      })
    }
    measure()
    document.fonts?.ready.then(measure)
    const ro = new ResizeObserver(measure)
    ro.observe(root)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(root)
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const chars = Array.from(text)
  const renderChars = (layer: 'face' | 'bloom') =>
    chars.map((ch, i) => {
      const custom = replace?.[i]
      const style: CSSProperties = { animationDelay: `${120 + i * 140 + (i % 2) * 60}ms` }
      if (custom !== undefined) {
        return (
          <span key={i} className="lt-char" style={{ ...style, WebkitTextFillColor: 'initial' }}>
            {layer === 'face' ? custom : <span style={{ visibility: 'hidden' }}>{custom}</span>}
          </span>
        )
      }
      return (
        <span key={i} className={layer === 'face' ? 'lt-char lt-face' : 'lt-char'} style={layer === 'face' ? { ...style, ...faceStyle } : style}>
          {ch === ' ' ? '\u00a0' : ch}
        </span>
      )
    })

  const bloomLight = `circle ${radius}px at calc(var(--lt-x, 50%) + ${BLOOM_PAD}px) calc(var(--lt-y, 50%) + ${BLOOM_PAD}px)`
  // Each letter carries its own copy of the light (offset by its position), because
  // background-clip:text on a parent is dropped for animated inline-block children.
  const faceStyle: CSSProperties = {
    backgroundImage: `radial-gradient(circle ${radius}px at calc(var(--lt-x, 50%) - var(--ox, 0px)) calc(var(--lt-y, 50%) - var(--oy, 0px)), #ffffff 0%, #ffe3d9 14%, ${color} 38%, #f2f2f2 68%, #dcdcdc 100%)`,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
  }

  return (
    <span
      ref={rootRef}
      aria-label={text}
      role="text"
      className={`relative inline-block select-none ${active ? 'lt-on' : ''} ${className}`}
    >
      {/* bloom: blurred orange copy, only visible near the light */}
      {/* The mask box is padded well past the blur, so the glow fades out instead of being cut off at the text's edge. */}
      <span
        aria-hidden
        className="pointer-events-none absolute whitespace-nowrap"
        style={{
          inset: -BLOOM_PAD,
          padding: BLOOM_PAD,
          WebkitMaskImage: `radial-gradient(${bloomLight}, #000 0%, rgba(0,0,0,.35) 45%, transparent 75%)`,
          maskImage: `radial-gradient(${bloomLight}, #000 0%, rgba(0,0,0,.35) 45%, transparent 75%)`,
        }}
      >
        <span className="block" style={{ color, filter: 'blur(22px)', opacity: 0.75 }}>
          {renderChars('bloom')}
        </span>
      </span>
      {/* face: lit letters */}
      <span
        aria-hidden
        className="relative whitespace-nowrap"
        style={{
          textShadow: 'none',
          filter: `drop-shadow(0 0 18px ${color}40)`,
        }}
      >
        {renderChars('face')}
      </span>
    </span>
  )
}
