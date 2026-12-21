import { useState } from 'react'
import Dither from './components/Dither'
import Preloader from './components/Preloader'
import SmoothCursor from './components/SmoothCursor'
import SmoothScroll from './components/SmoothScroll'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import About from './sections/About'
import Process from './sections/Process'
import Projects from './sections/Projects'
import Team from './sections/Team'
import Join from './sections/Join'
import Footer from './sections/Footer'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  return (
    <SmoothScroll paused={!loaded}>
      {/* Site background: dithered SPADE-orange waves, dimmed so text stays readable */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <Dither
          waveColor="#F73904"
          backgroundColor="#0B0B0B"
          ditherMode="bayer"
          colorNum={4}
          pixelSize={2}
          waveSpeed={0.04}
          waveFrequency={3}
          waveAmplitude={0.3}
          mouseEffect="reveal"
          mouseRadius={0.3}
        />
        <div className="absolute inset-0 bg-ink/90" />
      </div>
      <div className="relative z-10 min-h-screen text-white">
        {!loaded && <Preloader onDone={() => setLoaded(true)} />}
        <SmoothCursor />
        <Nav />
        <main>
          <Hero ready={loaded} />
          <About />
          <Process />
          <Projects />
          <Team />
          <Join />
        </main>
        <Footer />
      </div>
    </SmoothScroll>
  )
}
