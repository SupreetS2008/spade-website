import { useEffect, useRef, useState } from 'react'
import { nav } from '../lib/content'
import { useLenisScroll } from '../components/SmoothScroll'

const SUITS = ['♠']

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('')
  const barRef = useRef<HTMLDivElement>(null)
  const lastY = useRef(0)

  useLenisScroll(({ scroll, progress }) => {
    if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`
    setScrolled(scroll > 40)
    const dy = scroll - lastY.current
    if (Math.abs(dy) > 6) {
      setHidden(dy > 0 && scroll > 200)
      lastY.current = scroll
    }
  })

  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // lock scroll + escape key while menu is open
  useEffect(() => {
    if (!open) return
    window.spadeLenis?.stop()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.spadeLenis?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[70] h-[2px] bg-white/5">
        <div ref={barRef} className="h-full origin-left bg-spade" style={{ transform: 'scaleX(0)' }} />
      </div>

      <header
        className={`fixed inset-x-0 top-0 z-[65] transition-[transform,background-color,border-color,backdrop-filter] duration-500 ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${scrolled && !open ? 'border-b border-white/10 bg-ink/70 backdrop-blur-xl' : 'border-b border-transparent'}`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:h-20 sm:px-8">
          <a href="#top" className="group flex items-center gap-2.5" aria-label="SPADE home" onClick={() => setOpen(false)}>
            <img
              src={`${import.meta.env.BASE_URL}brand/spade_mark_transparent.png`}
              alt=""
              className="h-7 w-7 object-contain transition-transform duration-500 group-hover:rotate-[360deg]"
            />
            <span className="font-display text-xl font-semibold tracking-[0.12em]">SPADE</span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className={`group relative flex items-baseline gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    active === n.id ? 'text-white' : 'text-white/55 hover:text-white'
                  }`}
                >
                  {n.label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-spade transition-transform duration-300 ${
                      active === n.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href="#join"
              className="hidden whitespace-nowrap rounded-full bg-spade px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-white hover:text-ink sm:inline-flex"
            >
              Join ↗
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="spade-menu"
              className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition hover:border-spade hover:text-spade"
            >
              <span className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 h-px w-4 bg-current transition-transform duration-300 ${
                    open ? 'top-1/2 rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 h-px w-4 bg-current transition-transform duration-300 ${
                    open ? 'top-1/2 -rotate-45' : 'bottom-0'
                  }`}
                />
              </span>
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </nav>
      </header>

      {/* full-screen overlay menu */}
      <div
        id="spade-menu"
        aria-hidden={!open}
        className={`fixed inset-0 z-[60] overflow-hidden bg-ink transition-[clip-path] duration-700 ease-[cubic-bezier(.76,0,.24,1)] ${
          open ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{ clipPath: open ? 'circle(150% at calc(100% - 4rem) 2.5rem)' : 'circle(0% at calc(100% - 4rem) 2.5rem)' }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[.06]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 bottom-[-10%] select-none font-display text-[60vh] leading-none text-spade/[0.06]">
          ♠
        </div>
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pt-20 sm:px-8">
          <ul className="space-y-1 sm:space-y-2">
            {nav.map((n, i) => (
              <li
                key={n.id}
                className="overflow-hidden"
                style={{
                  transition: 'transform .7s cubic-bezier(.2,.8,.2,1), opacity .7s',
                  transitionDelay: open ? `${0.25 + i * 0.07}s` : '0s',
                  transform: open ? 'none' : 'translateY(60%)',
                  opacity: open ? 1 : 0,
                }}
              >
                <a
                  href={`#${n.id}`}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline gap-4 sm:gap-8"
                >
                  <span className="font-display text-5xl font-medium leading-[1.05] text-white transition-[color,transform] duration-500 group-hover:translate-x-3 group-hover:text-spade sm:text-7xl lg:text-8xl">
                    {n.label}
                  </span>
                  <span className="translate-x-[-1rem] text-3xl text-spade opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:rotate-[360deg] group-hover:opacity-100 sm:text-5xl">
                    {SUITS[i % SUITS.length]}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div
            className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 transition-opacity duration-700"
            style={{ opacity: open ? 1 : 0, transitionDelay: open ? '.7s' : '0s' }}
          >
            <span>Texas A&amp;M University</span>
            <span>Student Project Association for Developing Engineers</span>
          </div>
        </div>
      </div>
    </>
  )
}
