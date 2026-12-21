import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import FlipCard from '../components/FlipCard'
import { useCardArt } from '../lib/cardArt'
import { club, officers } from '../lib/content'

const CARD_RATIO = 880 / 630

function useCardWidth() {
  const [w, setW] = useState(240)
  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth
      setW(vw < 480 ? Math.min(280, vw - 64) : vw < 1024 ? 220 : 240)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return w
}

// Links on the back must not start a flip.
const noFlip = { onPointerDown: (e: { stopPropagation: () => void }) => e.stopPropagation() }

function ContactBack({ o }: { o: (typeof officers)[number] }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 border-2 border-spade/70 px-5 text-center" style={{ borderRadius: 18 }}>
      <span className="font-display text-4xl text-spade">{o.rank}♠</span>
      <div>
        <p className="font-display text-2xl leading-tight text-white">{o.name}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-spade">{o.role}</p>
      </div>
      <div className="h-px w-12 bg-white/20" />
      {o.email ? (
        <a href={`mailto:${o.email}`} {...noFlip} className="break-all text-sm text-white underline decoration-spade underline-offset-4 hover:text-spade">
          {o.email}
        </a>
      ) : (
        <a href={club.discord} target="_blank" rel="noopener noreferrer" {...noFlip} className="text-sm text-white underline decoration-spade underline-offset-4 hover:text-spade">
          Message on Discord ↗
        </a>
      )}
    </div>
  )
}

function OfficerCard({ index, width }: { index: number; width: number }) {
  const o = officers[index]
  const reduce = useReducedMotion()
  const front = useCardArt({ rank: o.rank, name: o.name, role: o.role, branch: '' })
  const height = Math.round(width * CARD_RATIO)

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay: reduce ? 0 : index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <FlipCard
        width={width}
        height={height}
        radius={18}
        background="#0B0B0B"
        color="#ffffff"
        glareOpacity={0.12}
        tiltMax={10}
        ariaLabel={`${o.name}, ${o.role}. Flip for contact info.`}
        front={
          front ? (
            <img src={front} alt="" draggable={false} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full border border-spade/40" style={{ borderRadius: 18 }} />
          )
        }
        back={<ContactBack o={o} />}
      />
    </motion.div>
  )
}

export default function Team() {
  const width = useCardWidth()
  return (
    <section id="team" className="relative px-6 py-24 md:px-12 md:py-32">
      <div className="relative mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.3em] text-spade">Officers</p>
        <h2 className="mt-4 font-display text-4xl leading-[1.05] md:text-6xl">Meet the officers.</h2>

        <div className="mt-16 flex flex-wrap justify-center gap-8">
          {officers.map((o, i) => (
            <OfficerCard key={o.name} index={i} width={width} />
          ))}
        </div>

        <p className="mt-10 text-center text-xs uppercase tracking-[0.3em] text-white/45">Click a card for contact info</p>
      </div>
    </section>
  )
}
