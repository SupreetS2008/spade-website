import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  autoRotate?: boolean
  height?: number
  label?: string
  initialYaw?: number
}

/**
 * Original "Spin Viewer": a CSS-3D stage you drag to rotate.
 * Inertia + damping on release, idle auto-rotation and a floor.
 */
export default function SpinViewer({ children, autoRotate = true, height = 360, label = 'Model', initialYaw = -30 }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const rotorRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)

  const s = useRef({
    yaw: initialYaw,
    pitch: -14,
    vYaw: 0,
    vPitch: 0,
    down: false,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    idleFor: 10,
    visible: true,
  })

  useEffect(() => {
    const stage = stageRef.current
    const rotor = rotorRef.current
    if (!stage || !rotor) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let raf = 0
    let last = performance.now()

    const io = new IntersectionObserver((e) => {
      s.current.visible = e.some((x) => x.isIntersecting)
    })
    io.observe(stage)

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const st = s.current
      if (!st.down) {
        st.idleFor += dt
        // inertia with damping
        st.yaw += st.vYaw * dt
        st.pitch += st.vPitch * dt
        const damp = Math.exp(-3.2 * dt)
        st.vYaw *= damp
        st.vPitch *= damp
        // spring pitch back to a pleasant viewing angle
        st.pitch += (-14 - st.pitch) * (1 - Math.exp(-1.6 * dt))
        if (autoRotate && !reduce && st.idleFor > 1.6 && Math.abs(st.vYaw) < 30) {
          st.yaw += 14 * dt
        }
      }
      st.pitch = Math.max(-40, Math.min(12, st.pitch))
      if (st.visible) {
        rotor.style.transform = `rotateX(${st.pitch}deg) rotateY(${st.yaw}deg)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [autoRotate])

  const onDown = (e: React.PointerEvent) => {
    const st = s.current
    st.down = true
    st.lastX = e.clientX
    st.lastY = e.clientY
    st.lastT = performance.now()
    st.vYaw = 0
    st.vPitch = 0
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const onMove = (e: React.PointerEvent) => {
    const st = s.current
    if (!st.down) return
    const now = performance.now()
    const dt = Math.max(1, now - st.lastT) / 1000
    const dx = e.clientX - st.lastX
    const dy = e.clientY - st.lastY
    st.yaw += dx * 0.45
    st.pitch -= dy * 0.25
    st.vYaw = (dx * 0.45) / dt
    st.vPitch = (-dy * 0.25) / dt
    st.lastX = e.clientX
    st.lastY = e.clientY
    st.lastT = now
  }
  const onUp = () => {
    const st = s.current
    st.down = false
    st.idleFor = 0
    st.vYaw = Math.max(-900, Math.min(900, st.vYaw))
    st.vPitch = Math.max(-300, Math.min(300, st.vPitch))
    setDragging(false)
  }

  return (
    <div
      ref={stageRef}
      data-cursor="Drag"
      role="img"
      aria-label={`${label} — interactive 3D model, drag to rotate`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className={`relative w-full select-none overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_70%,rgba(247,57,4,0.18),transparent_60%)] ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ height, perspective: 1100, touchAction: 'pan-y' }}
    >
      <div className="absolute inset-0 flex items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
        <div ref={rotorRef} style={{ transformStyle: 'preserve-3d', position: 'relative', width: 0, height: 0, top: height * 0.08 }}>
          {/* floor grid */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              width: 520,
              height: 520,
              left: -260,
              top: -260,
              transform: 'rotateX(90deg)',
              backgroundImage:
                'linear-gradient(rgba(247,57,4,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(247,57,4,.35) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
              maskImage: 'radial-gradient(circle at center, black 10%, transparent 68%)',
              WebkitMaskImage: 'radial-gradient(circle at center, black 10%, transparent 68%)',
              boxShadow: 'inset 0 0 120px rgba(247,57,4,.25)',
            }}
          />
          {children}
        </div>
      </div>

      {/* HUD */}
      <div className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
        {label}
      </div>
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">
        Drag to rotate
      </div>
    </div>
  )
}
