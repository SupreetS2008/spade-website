import { motion, useReducedMotion } from 'motion/react'
import SpinViewer from '../components/SpinViewer'
import { RcTruckModel, RoboticArmModel } from '../components/models'
import { projects, timeline } from '../lib/content'

function ProjectCard({ p, index }: { p: (typeof projects)[number]; index: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col rounded-2xl border border-white/10 bg-ink-2 p-4 sm:p-6"
    >
      <SpinViewer label={p.name} height={320} initialYaw={p.id === 'rc-truck' ? -32 : 20}>
        {p.id === 'rc-truck' ? <RcTruckModel /> : <RoboticArmModel />}
      </SpinViewer>

      <h3 className="mt-6 font-display text-3xl sm:text-4xl">{p.name}</h3>
      <p className="mt-2 text-white/70">{p.blurb}</p>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-3">
        {p.specs.map(([k, v]) => (
          <div key={k} className="bg-ink-2 px-4 py-3">
            <dt className="text-[11px] uppercase tracking-[0.15em] text-white/45">{k}</dt>
            <dd className="mt-1 text-sm text-white">{v}</dd>
          </div>
        ))}
      </dl>
    </motion.article>
  )
}

// Today's position in the Project 1 timeline (phases are due on these dates).
const DUE = ['2026-11-01', '2026-11-30', '2026-12-15', '2027-01-01', '2027-01-01'].map((d) => new Date(d + 'T23:59:59'))
const current = Math.max(0, DUE.findIndex((d) => Date.now() <= d.getTime()))

export default function Projects() {
  return (
    <section id="projects" className="relative px-6 py-28 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.3em] text-spade">Project 1</p>
        <h2 className="mt-4 font-display text-4xl leading-[1.05] sm:text-6xl">RC Truck with Robotic Arm</h2>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} index={i} />
          ))}
        </div>

        {/* timeline */}
        <div id="timeline" className="mt-16">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">Timeline · flexible and subject to change</p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-5">
            {timeline.map((t, i) => {
              const done = i < current
              const now = i === current
              return (
                <li
                  key={t.phase}
                  className={`rounded-xl border px-4 py-4 ${now ? 'border-spade bg-spade/10' : 'border-white/10'} ${done ? 'opacity-60' : ''}`}
                >
                  <span className={`text-xs ${now ? 'text-spade' : 'text-white/45'}`}>
                    {t.phase}
                    {now ? ' · now' : ''}
                  </span>
                  <p className="mt-1 font-display text-xl">{t.title}</p>
                  <p className="mt-1 text-xs text-white/50">Due {t.due}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
