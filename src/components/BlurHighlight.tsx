import { useMemo, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

type Props = {
  text: string
  /** Words or phrases (case-insensitive) that get an orange marker sweep. */
  highlight?: string[]
  className?: string
  /** Marker colour. */
  color?: string
}

type Token = { word: string; hl: boolean; hlEnd: boolean }

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9&-]/g, '')

function tokenize(text: string, highlight: string[]): Token[] {
  const words = text.split(/\s+/).filter(Boolean)
  const flags = words.map(() => ({ hl: false, hlEnd: false }))
  const normed = words.map(norm)
  for (const phrase of highlight) {
    const parts = phrase.split(/\s+/).map(norm).filter(Boolean)
    if (!parts.length) continue
    for (let i = 0; i + parts.length <= normed.length; i++) {
      if (parts.every((p, j) => normed[i + j] === p)) {
        for (let j = 0; j < parts.length; j++) flags[i + j].hl = true
        flags[i + parts.length - 1].hlEnd = true
      }
    }
  }
  return words.map((word, i) => ({ word, ...flags[i] }))
}

function Word({ token, progress, start, end, color }: { token: Token; progress: MotionValue<number>; start: number; end: number; color: string }) {
  const blur = useTransform(progress, [start, end], [10, 0])
  const filter = useTransform(blur, (b) => `blur(${b.toFixed(2)}px)`)
  const opacity = useTransform(progress, [start, end], [0.12, 1])
  const y = useTransform(progress, [start, end], [8, 0])
  const marker = useTransform(progress, [end, Math.min(1, end + 0.08)], [0, 1])

  return (
    <span className="relative inline-block whitespace-pre">
      {token.hl && (
        <motion.span
          aria-hidden
          className="absolute -z-0 rounded-[3px]"
          style={{
            left: '-0.08em',
            right: token.hlEnd ? '0.18em' : '-0.02em',
            top: '0.12em',
            bottom: '0.06em',
            background: color,
            scaleX: marker,
            transformOrigin: 'left center',
            skewX: -6,
          }}
        />
      )}
      <motion.span className="relative" style={{ filter, opacity, y, display: 'inline-block', color: token.hl ? '#fff' : undefined }}>
        {token.word}
      </motion.span>
      {' '}
    </span>
  )
}

/**
 * Original "blur highlight": each word starts blurred and dim, then sharpens and brightens
 * as the paragraph scrolls through the viewport. Highlighted phrases get an orange marker
 * that sweeps in behind them once they are in focus.
 */
export default function BlurHighlight({ text, highlight = [], className = '', color = '#F73904' }: Props) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const tokens = useMemo(() => tokenize(text, highlight), [text, highlight])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.45'] })

  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {tokens.map((t, i) => (
          <span key={i} className="relative inline-block whitespace-pre">
            {t.hl && <span aria-hidden className="absolute rounded-[3px]" style={{ left: '-0.08em', right: t.hlEnd ? '0.18em' : '-0.02em', top: '0.12em', bottom: '0.06em', background: color }} />}
            <span className="relative">{t.word}</span>{' '}
          </span>
        ))}
      </p>
    )
  }

  const n = tokens.length
  const span = 0.9
  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden>
        {tokens.map((t, i) => {
          const start = (i / n) * span * 0.85
          const end = Math.min(0.98, start + 0.12)
          return <Word key={i} token={t} progress={scrollYProgress} start={start} end={end} color={color} />
        })}
      </span>
    </p>
  )
}
