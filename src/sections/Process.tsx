import BendingMarquee from '../components/BendingMarquee'
import CardSpread from '../components/CardSpread'
import { marqueeWords, process } from '../lib/content'

export default function Process() {
  return (
    <section id="process" className="relative overflow-hidden py-24 md:py-32">
      <BendingMarquee items={marqueeWords} doubleBand={false} className="mb-16 md:mb-20" />

      <div className="relative mx-auto max-w-6xl px-6">
        <p className="text-xs uppercase tracking-[0.3em] text-spade">How we work</p>
        <h2 className="mt-4 font-display text-4xl leading-[1.05] md:text-6xl">Five meetings per project.</h2>

        <CardSpread cards={process} className="mt-14 md:mt-16" />
      </div>
    </section>
  )
}
