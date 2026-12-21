import { useEffect, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'

declare global {
  interface Window {
    /** The site's Lenis instance (window.lenis is reserved by Lenis itself). */
    spadeLenis?: Lenis
  }
}

export type ScrollInfo = { scroll: number; progress: number; velocity: number; direction: number }

type Listener = (info: ScrollInfo) => void
const listeners = new Set<Listener>()

function emit(info: ScrollInfo) {
  listeners.forEach((l) => l(info))
}

function nativeInfo(): ScrollInfo {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  return { scroll: window.scrollY, progress: window.scrollY / max, velocity: 0, direction: 0 }
}

/** The active Lenis instance, if smooth scrolling is on. */
export const getLenis = () => window.spadeLenis

/** Subscribe to scroll updates (progress 0..1, velocity, direction). Works with or without Lenis. */
export function useLenisScroll(cb: Listener) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => {
    const l: Listener = (info) => ref.current(info)
    listeners.add(l)
    l(nativeInfo())
    return () => {
      listeners.delete(l)
    }
  }, [])
}

export default function SmoothScroll({ children, paused }: { children: ReactNode; paused?: boolean }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let lenis: Lenis | null = null
    let lastY = window.scrollY

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
      lenisRef.current = lenis
      window.spadeLenis = lenis
      lenis.on('scroll', (l: Lenis) => {
        emit({ scroll: l.scroll, progress: l.progress, velocity: l.velocity, direction: l.direction })
      })
      const loop = (t: number) => {
        lenis?.raf(t)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }

    const onNative = () => {
      if (lenis) return
      const info = nativeInfo()
      info.direction = Math.sign(window.scrollY - lastY)
      info.velocity = window.scrollY - lastY
      lastY = window.scrollY
      emit(info)
    }
    window.addEventListener('scroll', onNative, { passive: true })

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (!a) return
      const hash = a.getAttribute('href') || '#'
      const target = hash === '#' || hash === '#top' ? 0 : document.querySelector(hash)
      if (target === null) return
      e.preventDefault()
      if (lenis) lenis.scrollTo(target as HTMLElement | number, { offset: -80 })
      else if (typeof target === 'number') window.scrollTo({ top: 0, behavior: 'smooth' })
      else window.scrollTo({ top: (target as HTMLElement).getBoundingClientRect().top + window.scrollY - 80 })
      history.replaceState(null, '', hash)
    }
    document.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onNative)
      document.removeEventListener('click', onClick)
      lenis?.destroy()
      lenisRef.current = null
      if (window.spadeLenis === lenis) window.spadeLenis = undefined
    }
  }, [])

  useEffect(() => {
    const l = lenisRef.current
    if (paused) {
      l?.stop()
      document.documentElement.style.overflow = 'hidden'
    } else {
      l?.start()
      document.documentElement.style.overflow = ''
    }
  }, [paused])

  return <>{children}</>
}
