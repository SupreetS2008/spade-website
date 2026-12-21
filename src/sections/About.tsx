import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import BlurHighlight from '../components/BlurHighlight'
import { club } from '../lib/content'
import { SpadeOutline } from './Hero'

export default function About() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [-20, 20])

  return (
    <section ref={ref} id="about" className="relative py-28 sm:py-36">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <motion.div className="hidden justify-center lg:flex" style={{ rotate }} aria-hidden>
          <SpadeOutline className="h-64 w-auto" strokeWidth={3} />
        </motion.div>

        <div>
          <p className="mb-8 text-xs uppercase tracking-[0.3em] text-spade">Mission</p>
          <BlurHighlight
            text={club.mission}
            highlight={['all majors and experience levels', 'hands-on project development']}
            className="font-display text-[clamp(1.6rem,3.2vw,2.75rem)] leading-[1.2] text-white"
          />
        </div>
      </div>
    </section>
  )
}
