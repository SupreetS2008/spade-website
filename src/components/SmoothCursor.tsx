import { useEffect, useRef, useState } from 'react'

const HOVER_SELECTOR = 'a, button, [role="button"], [data-cursor], input, textarea, select, label'

export default function SmoothCursor() {
  const [enabled, setEnabled] = useState(false)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('has-smooth-cursor')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const dot = { x: target.x, y: target.y, vx: 0, vy: 0, rot: 0 }
    const ring = { x: target.x, y: target.y, vx: 0, vy: 0, s: 1, sv: 0 }
    let hovering = false
    let pressed = false
    let visible = false
    let raf = 0
    let last = performance.now()

    const setVisible = (v: boolean) => {
      visible = v
      if (dotRef.current) dotRef.current.style.opacity = v ? '1' : '0'
      if (ringRef.current) ringRef.current.style.opacity = v ? '1' : '0'
    }

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      if (!visible) {
        dot.x = ring.x = e.clientX
        dot.y = ring.y = e.clientY
        setVisible(true)
      }
    }
    const onOver = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.(HOVER_SELECTOR) as HTMLElement | null
      hovering = !!el
      const label = el?.getAttribute('data-cursor') || ''
      if (labelRef.current) {
        labelRef.current.textContent = label
        labelRef.current.style.opacity = label ? '1' : '0'
      }
      if (ringRef.current) ringRef.current.dataset.label = label ? '1' : ''
    }
    const onDown = () => (pressed = true)
    const onUp = () => (pressed = false)
    const onLeave = () => setVisible(false)

    const spring = (p: { x: number; y: number; vx: number; vy: number }, k: number, d: number, dt: number) => {
      p.vx += ((target.x - p.x) * k - p.vx * d) * dt
      p.vy += ((target.y - p.y) * k - p.vy * d) * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
    }

    const tick = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      if (reduce) {
        dot.x = ring.x = target.x
        dot.y = ring.y = target.y
      } else {
        const steps = 4
        for (let i = 0; i < steps; i++) {
          spring(dot, 900, 50, dt / steps)
          spring(ring, 170, 22, dt / steps)
        }
      }
      const speed = Math.hypot(dot.vx, dot.vy)
      const wantRot = speed > 40 ? (Math.atan2(dot.vy, dot.vx) * 180) / Math.PI + 90 : 0
      let delta = wantRot - dot.rot
      delta = ((delta + 540) % 360) - 180
      dot.rot += delta * Math.min(1, dt * 12)
      const stretch = Math.min(0.35, speed / 4000)

      const label = ringRef.current?.dataset.label === '1'
      const targetScale = (label ? 2.6 : hovering ? 1.8 : 1) * (pressed ? 0.8 : 1)
      ring.sv += ((targetScale - ring.s) * 260 - ring.sv * 20) * dt
      ring.s += ring.sv * dt

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dot.x}px, ${dot.y}px, 0) translate(-50%, -50%) rotate(${dot.rot}deg) scale(${(hovering ? 0.6 : 1) * (1 - stretch * 0.4)}, ${(hovering ? 0.6 : 1) * (1 + stretch)})`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${ring.s})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.documentElement.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove('has-smooth-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div
        ref={ringRef}
        className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-white opacity-0 transition-[opacity,background-color] duration-200 data-[label='1']:bg-white"
        style={{ mixBlendMode: 'difference', willChange: 'transform' }}
      >
        <span
          ref={labelRef}
          className="font-mono text-[5px] font-semibold uppercase tracking-[0.15em] text-black opacity-0 transition-opacity"
        />
      </div>
      <div
        ref={dotRef}
        className="absolute left-0 top-0 text-[18px] leading-none text-spade opacity-0 transition-opacity duration-200"
        style={{ willChange: 'transform', filter: 'drop-shadow(0 0 6px rgba(247,57,4,.6))' }}
      >
        ♠
      </div>
    </div>
  )
}
