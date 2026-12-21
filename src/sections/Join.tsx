import { motion, useReducedMotion } from 'motion/react'
import { club } from '../lib/content'

export default function Join() {
  const reduce = useReducedMotion()
  return (
    <section id="join" className="relative overflow-hidden px-6 py-28 md:py-36">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-3xl rounded-3xl border border-spade/40 bg-ink-2 px-8 py-16 text-center shadow-[0_0_80px_-30px_#F73904]"
      >
        <img src={`${import.meta.env.BASE_URL}brand/server_icon.png`} alt="" className="mx-auto h-20 w-20 rounded-2xl" />
        <p className="mt-8 text-xs uppercase tracking-[0.3em] text-spade">Join</p>
        <h2 className="mt-4 font-display text-4xl leading-[1.05] md:text-6xl">Join SPADE</h2>
        <p className="mx-auto mt-5 max-w-lg text-white/70">
          Open to {club.school} students of all majors and experience levels.
        </p>
        <a
          href={club.discord}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-spade px-8 py-4 font-medium text-white transition hover:scale-[1.04]"
        >
          Join the Discord ↗
        </a>
      </motion.div>
    </section>
  )
}
