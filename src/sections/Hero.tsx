import { useEffect, useRef, type MouseEvent } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import LuminousType from '../components/LuminousType'
import { club } from '../lib/content'

const ORANGE = '#F73904'
const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '7', '5', '3', '2']

export function SpadeOutline({ className = '', stroke = ORANGE, strokeWidth = 5, glow = true }: { className?: string; stroke?: string; strokeWidth?: number; glow?: boolean }) {
  return (
    <svg viewBox="0 0 100 124" className={className} fill="none" aria-hidden style={glow ? { filter: `drop-shadow(0 0 10px ${stroke}) drop-shadow(0 0 28px ${stroke}88)` } : undefined}>
      <path
        d="M50 5 C 50 5, 7 45, 7 72 C 7 90, 23 100, 38 94 C 44 91, 47 87, 48 84 C 47 98, 42 108, 33 117 L 67 117 C 58 108, 53 98, 52 84 C 53 87, 56 91, 62 94 C 77 100, 93 90, 93 72 C 93 45, 50 5, 50 5 Z"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="miter"
      />
    </svg>
  )
}

function scrollToHash(e: MouseEvent<HTMLAnchorElement>, hash: string) {
  e.preventDefault()
  const lenis = window.spadeLenis
  if (lenis) lenis.scrollTo(hash, { offset: 0, duration: 1.6 })
  else document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
}

/* ---------------- falling card field ---------------- */

type Flake = {
  kind: 'card' | 'pip'
  x: number
  y: number
  z: number // depth 0.2 (far) .. 1 (near)
  rot: number
  vr: number
  vy: number
  sway: number
  phase: number
  rank: string
  face: 'front' | 'back'
}

function makeFlake(w: number, h: number, initial: boolean): Flake {
  const kind = Math.random() < 0.42 ? 'card' : 'pip'
  const z = 0.2 + Math.random() * 0.8
  return {
    kind,
    x: Math.random() * w,
    y: initial ? Math.random() * h : -80 - Math.random() * 200,
    z,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.6,
    vy: 14 + z * 34,
    sway: 10 + Math.random() * 30,
    phase: Math.random() * Math.PI * 2,
    rank: RANKS[(Math.random() * RANKS.length) | 0],
    face: Math.random() < 0.65 ? 'front' : 'back',
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function CardField() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let w = 0
    let h = 0
    let flakes: Flake[] = []
    const mouse = { x: 0, y: 0, cx: 0, cy: 0 }
    let raf = 0
    let last = performance.now()
    let visible = true

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(46, Math.max(18, (w * h) / 38000)))
      flakes = Array.from({ length: count }, () => makeFlake(w, h, true)).sort((a, b) => a.z - b.z)
      if (reduce) draw(0)
    }

    const drawCard = (f: Flake) => {
      const cw = 34 + f.z * 40
      const ch = cw * 1.4
      const alpha = 0.12 + f.z * 0.5
      ctx.globalAlpha = alpha
      roundRect(ctx, -cw / 2, -ch / 2, cw, ch, cw * 0.1)
      if (f.face === 'back') {
        ctx.fillStyle = '#140805'
        ctx.fill()
        ctx.strokeStyle = ORANGE
        ctx.lineWidth = 1.2
        ctx.stroke()
        ctx.save()
        ctx.clip()
        ctx.strokeStyle = 'rgba(247,57,4,.45)'
        ctx.lineWidth = 0.8
        for (let i = -ch; i < ch; i += 6) {
          ctx.beginPath()
          ctx.moveTo(-cw, i)
          ctx.lineTo(cw, i + cw)
          ctx.stroke()
        }
        ctx.restore()
        ctx.fillStyle = ORANGE
        ctx.font = `${cw * 0.5}px serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('♠', 0, 0)
      } else {
        ctx.fillStyle = '#f4efe6'
        ctx.fill()
        ctx.fillStyle = '#0B0B0B'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        ctx.font = `600 ${cw * 0.22}px "Playfair Display", serif`
        ctx.fillText(f.rank, -cw / 2 + cw * 0.09, -ch / 2 + cw * 0.08)
        ctx.fillStyle = f.rank === 'A' ? ORANGE : '#0B0B0B'
        ctx.font = `${cw * (f.rank === 'A' ? 0.62 : 0.42)}px serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('♠', 0, cw * 0.04)
      }
    }

    const drawPip = (f: Flake) => {
      const s = 10 + f.z * 22
      ctx.globalAlpha = 0.1 + f.z * 0.45
      ctx.fillStyle = f.face === 'front' ? ORANGE : 'rgba(255,255,255,.8)'
      ctx.font = `${s}px serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('♠', 0, 0)
    }

    function draw(dt: number) {
      ctx!.clearRect(0, 0, w, h)
      mouse.cx += (mouse.x - mouse.cx) * 0.06
      mouse.cy += (mouse.y - mouse.cy) * 0.06
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.vy * dt
        f.rot += f.vr * dt
        f.phase += dt * 0.6
        if (f.y > h + 120) flakes[i] = Object.assign(makeFlake(w, h, false), { z: f.z })
        const px = f.x + Math.sin(f.phase) * f.sway - mouse.cx * f.z * 40
        const py = f.y - mouse.cy * f.z * 24
        ctx!.save()
        ctx!.translate(px, py)
        ctx!.rotate(f.rot)
        // fake 3D flip: squash x with a slow cosine
        ctx!.scale(Math.max(0.15, Math.abs(Math.cos(f.phase * 0.7))), 1)
        if (f.kind === 'card') drawCard(f)
        else drawPip(f)
        ctx!.restore()
      }
      ctx!.globalAlpha = 1
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      draw(dt)
      raf = visible ? requestAnimationFrame(tick) : 0
    }

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5
      mouse.y = e.clientY / window.innerHeight - 0.5
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf && !reduce) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    if (!reduce) raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
}



/* ---------------- hero ---------------- */

const ease = [0.22, 1, 0.36, 1] as const

export default function Hero({ ready }: { ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 220])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const anim = (delay: number) => ({
    initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
    animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined,
    transition: { duration: 1.1, delay, ease },
  })

  return (
    <section ref={sectionRef} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* background layers */}
      <motion.div aria-hidden className="absolute inset-0" style={{ scale: bgScale }}>
        <div className="absolute left-1/2 top-[42%] h-[70vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-spade/25 blur-[120px]" />
        <CardField />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#0B0B0B_95%)]" />
      </motion.div>

      {/* content */}
      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-32 text-center">
        <motion.p {...anim(0.1)} className="mb-6 font-mono text-[11px] uppercase tracking-[0.35em] text-white/60 sm:text-xs">
          Texas A&amp;M University
        </motion.p>

        <h1 className="sr-only">SPADE — {club.long}</h1>
        <div aria-hidden className="font-display text-[clamp(4.5rem,19vw,17rem)] font-normal leading-[0.85] tracking-[0.02em]">
          <LuminousType
            text="SPADE"
            active={ready}
            radius={300}
            replace={{
              2: <SpadeOutline className="mx-[0.02em] inline-block h-[0.98em] w-[0.74em] -translate-y-[0.08em] align-baseline" strokeWidth={4.5} />,
            }}
          />
        </div>

        <motion.p {...anim(0.9)} className="mt-6 max-w-2xl font-display text-lg text-white/85 sm:text-2xl">
          {club.long}
        </motion.p>

        <motion.div {...anim(1.2)} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href={club.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative overflow-hidden rounded-full bg-spade px-7 py-3.5 font-medium text-white shadow-[0_0_40px_-8px_#F73904] transition-transform hover:scale-[1.04]"
          >
            <span className="relative z-10">Join the Discord ↗</span>
            <span className="absolute inset-0 -translate-x-full bg-white/25 transition-transform duration-500 group-hover:translate-x-0" />
          </a>
          <a
            href="#about"
            onClick={(e) => scrollToHash(e, '#about')}
            className="group flex items-center gap-3 rounded-full border border-white/20 px-6 py-3.5 font-mono text-sm uppercase tracking-widest text-white/80 transition-colors hover:border-spade hover:text-white"
          >
            Learn more
            <span className="inline-block transition-transform group-hover:translate-y-1">↓</span>
          </a>
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.div {...anim(1.7)} aria-hidden className="relative z-10 mb-4 hidden flex-col items-center gap-2 md:flex">
        <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/40">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <motion.span
            className="absolute left-0 top-0 h-1/2 w-px bg-spade"
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.div>
    </section>
  )
}
