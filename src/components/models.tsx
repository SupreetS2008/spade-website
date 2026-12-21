import type { CSSProperties, ReactNode } from 'react'

/* Blueprint-style CSS-3D models. Units are inches, scaled by S px/in.
   Axes: x = length (front at -x), y = up, z = width. */

const ORANGE = '#F73904'
const P3D: CSSProperties = { position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' }

type BoxProps = {
  w: number // x size (px)
  h: number // y size (px)
  d: number // z size (px)
  x?: number
  y?: number // up-positive, px
  z?: number
  fill?: string
  edge?: string
  glow?: boolean
}

/** Six-faced CSS box centered at (x, y, z). */
export function Box({ w, h, d, x = 0, y = 0, z = 0, fill = 'rgba(11,11,11,0.55)', edge = ORANGE, glow = false }: BoxProps) {
  const face = (fw: number, fh: number, transform: string): CSSProperties => ({
    position: 'absolute',
    width: fw,
    height: fh,
    left: -fw / 2,
    top: -fh / 2,
    transform,
    background: fill,
    border: `1px solid ${edge}`,
    boxShadow: glow ? `0 0 10px ${edge}55, inset 0 0 8px ${edge}33` : undefined,
    backfaceVisibility: 'visible',
  })
  return (
    <div style={{ ...P3D, transform: `translate3d(${x}px, ${-y}px, ${z}px)` }}>
      <div style={face(w, h, `translateZ(${d / 2}px)`)} />
      <div style={face(w, h, `rotateY(180deg) translateZ(${d / 2}px)`)} />
      <div style={face(d, h, `rotateY(90deg) translateZ(${w / 2}px)`)} />
      <div style={face(d, h, `rotateY(-90deg) translateZ(${w / 2}px)`)} />
      <div style={face(w, d, `rotateX(90deg) translateZ(${h / 2}px)`)} />
      <div style={face(w, d, `rotateX(-90deg) translateZ(${h / 2}px)`)} />
    </div>
  )
}

/** Wheel: two rim discs plus tread slats around the axle (axis = z). */
function Wheel({ dia, width, x, y, z }: { dia: number; width: number; x: number; y: number; z: number }) {
  const r = dia / 2
  const slats = 14
  const slatH = (Math.PI * dia) / slats + 0.5
  const disc = (dz: number): CSSProperties => ({
    position: 'absolute',
    width: dia,
    height: dia,
    left: -r,
    top: -r,
    borderRadius: '50%',
    border: `1.5px solid ${ORANGE}`,
    background: 'radial-gradient(circle, rgba(247,57,4,.35) 0 18%, rgba(11,11,11,.8) 20% 62%, rgba(255,255,255,.08) 64% 100%)',
    transform: `translateZ(${dz}px)`,
  })
  return (
    <div style={{ ...P3D, transform: `translate3d(${x}px, ${-y}px, ${z}px)` }}>
      <div className="spade-wheel-spin" style={{ ...P3D }}>
        <div style={disc(width / 2)} />
        <div style={disc(-width / 2)} />
        {Array.from({ length: slats }, (_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: slatH,
              height: width,
              left: -slatH / 2,
              top: -width / 2,
              background: 'rgba(20,20,20,.9)',
              borderLeft: '1px solid rgba(255,255,255,.15)',
              transform: `rotateZ(${(360 / slats) * i}deg) translateY(${-r}px) rotateX(90deg)`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

function Keyframes() {
  return (
    <style>{`
      @keyframes spade-yaw { 0%,100% { transform: rotateY(-35deg) } 50% { transform: rotateY(35deg) } }
      @keyframes spade-j1 { 0%,100% { transform: rotateZ(-14deg) } 50% { transform: rotateZ(10deg) } }
      @keyframes spade-j2 { 0%,100% { transform: rotateZ(38deg) } 50% { transform: rotateZ(62deg) } }
      @keyframes spade-j3 { 0%,100% { transform: rotateZ(30deg) } 50% { transform: rotateZ(-6deg) } }
      @keyframes spade-grip-a { 0%,100% { transform: rotateZ(-14deg) } 50% { transform: rotateZ(4deg) } }
      @keyframes spade-grip-b { 0%,100% { transform: rotateZ(14deg) } 50% { transform: rotateZ(-4deg) } }
      @keyframes spade-wheel { to { transform: rotateZ(-360deg) } }
      .spade-wheel-spin { animation: spade-wheel 3.2s linear infinite; }
      @media (prefers-reduced-motion: reduce) {
        .spade-arm * , .spade-wheel-spin { animation: none !important; }
      }
    `}</style>
  )
}

function Joint({ children, at = 0, anim, dur = 6 }: { children: ReactNode; at?: number; anim?: string; dur?: number }) {
  return (
    <div style={{ ...P3D, transform: `translateY(${-at}px)` }}>
      <div style={{ ...P3D, animation: anim ? `${anim} ${dur}s ease-in-out infinite` : undefined }}>{children}</div>
    </div>
  )
}

/** Five-DOF tension-driven arm. Origin is at the base plate's underside. */
function Arm({ S, withDeck = false }: { S: number; withDeck?: boolean }) {
  const L1 = 7 * S
  const L2 = 6 * S
  const L3 = 3.2 * S
  const t = 1.3 * S
  return (
    <div className="spade-arm" style={P3D}>
      {withDeck && <Box w={8 * S} h={0.5 * S} d={11 * S} y={0.25 * S} fill="rgba(247,57,4,.12)" />}
      {/* base turret */}
      <Box w={3.6 * S} h={1.2 * S} d={3.6 * S} y={(withDeck ? 0.5 : 0) * S + 0.6 * S} fill="rgba(247,57,4,.25)" glow />
      <div style={{ ...P3D, transform: `translateY(${-(withDeck ? 1.7 : 1.2) * S}px)` }}>
        <Joint anim="spade-yaw" dur={9}>
          <Box w={2.6 * S} h={1.1 * S} d={2.6 * S} y={0.55 * S} />
          <Joint at={1.1 * S} anim="spade-j1" dur={7}>
            <Box w={t} h={L1} d={t} y={L1 / 2} fill="rgba(255,255,255,.06)" edge="#ffffff" />
            {/* tension cable */}
            <Box w={1} h={L1} d={1} x={t * 0.8} y={L1 / 2} fill={ORANGE} edge={ORANGE} />
            <Joint at={L1} anim="spade-j2" dur={7}>
              <Box w={t * 0.9} h={L2} d={t * 0.9} y={L2 / 2} fill="rgba(255,255,255,.06)" edge="#ffffff" />
              <Joint at={L2} anim="spade-j3" dur={5}>
                <Box w={t * 0.8} h={L3} d={t * 0.8} y={L3 / 2} fill="rgba(247,57,4,.2)" />
                <Joint at={L3}>
                  <Box w={2 * S} h={0.4 * S} d={t} y={0.2 * S} />
                  <div style={{ ...P3D, transform: `translateX(${-0.8 * S}px) translateY(${-0.4 * S}px)` }}>
                    <div style={{ ...P3D, animation: 'spade-grip-a 3s ease-in-out infinite' }}>
                      <Box w={0.35 * S} h={1.6 * S} d={t * 0.8} y={0.8 * S} glow />
                    </div>
                  </div>
                  <div style={{ ...P3D, transform: `translateX(${0.8 * S}px) translateY(${-0.4 * S}px)` }}>
                    <div style={{ ...P3D, animation: 'spade-grip-b 3s ease-in-out infinite' }}>
                      <Box w={0.35 * S} h={1.6 * S} d={t * 0.8} y={0.8 * S} glow />
                    </div>
                  </div>
                </Joint>
              </Joint>
            </Joint>
          </Joint>
        </Joint>
      </div>
    </div>
  )
}

/**
 * RC truck from SHARED_DIMENSIONS: 34.5 L × 18 W × 13.5 H in, wheelbase 23, track 15,
 * tires 6.75 × 3.0, clearance 2.25. Zones along the length measured from the front bumper.
 */
export function RcTruckModel({ scale = 8, withArm = true }: { scale?: number; withArm?: boolean }) {
  const S = scale
  const L = 34.5
  // map an interval [a, b] along the length to center-x in px (origin at mid-length)
  const cx = (a: number, b: number) => ((a + b) / 2 - L / 2) * S
  const len = (a: number, b: number) => (b - a) * S
  const lift = 6.5 * S // drop model so it sits nicely in the stage
  return (
    <div style={{ ...P3D, transform: `translateY(${lift * 0.15}px)` }}>
      <Keyframes />
      {/* ground shadow */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: L * S,
          height: 18 * S,
          left: (-L * S) / 2,
          top: -9 * S,
          transform: 'rotateX(90deg) translateZ(-1px)',
          background: 'radial-gradient(ellipse, rgba(247,57,4,.35), transparent 70%)',
          filter: 'blur(6px)',
        }}
      />
      {/* chassis rails */}
      <Box w={len(0.5, 34)} h={1.2 * S} d={2 * S} x={cx(0.5, 34)} y={2.25 * S + 0.6 * S} z={5 * S} />
      <Box w={len(0.5, 34)} h={1.2 * S} d={2 * S} x={cx(0.5, 34)} y={2.25 * S + 0.6 * S} z={-5 * S} />
      {/* axles */}
      <Box w={0.8 * S} h={0.8 * S} d={15 * S} x={cx(4.5, 4.5)} y={3.375 * S} fill="rgba(255,255,255,.1)" edge="#fff" />
      <Box w={0.8 * S} h={0.8 * S} d={15 * S} x={cx(27.5, 27.5)} y={3.375 * S} fill="rgba(255,255,255,.1)" edge="#fff" />
      {/* wheels: track 15 → z = ±7.5 in */}
      {[4.5, 27.5].map((ax) =>
        [-7.5, 7.5].map((tz) => (
          <Wheel key={`${ax}${tz}`} dia={6.75 * S} width={3 * S} x={cx(ax, ax)} y={3.375 * S} z={tz * S} />
        )),
      )}
      {/* bumpers */}
      <Box w={len(0, 1)} h={2 * S} d={16 * S} x={cx(0, 1)} y={4 * S} glow />
      <Box w={len(33.5, 34.5)} h={2 * S} d={16 * S} x={cx(33.5, 34.5)} y={4 * S} glow />
      {/* floor pan 4.5 → 6.0 in */}
      <Box w={len(1, 33.5)} h={1.5 * S} d={12 * S} x={cx(1, 33.5)} y={5.25 * S} fill="rgba(11,11,11,.7)" />
      {/* hood 1.0–6.5, 5.5 × 12 */}
      <Box w={len(1, 6.5)} h={3 * S} d={12 * S} x={cx(1, 6.5)} y={7.5 * S} fill="rgba(247,57,4,.16)" />
      {/* cab 6.5–13.0, 6.5 × 12, roof 13.5 */}
      <Box w={len(6.5, 13)} h={7.5 * S} d={12 * S} x={cx(6.5, 13)} y={9.75 * S} fill="rgba(255,255,255,.05)" edge="#ffffff" />
      {/* windshield accent */}
      <Box w={0.3 * S} h={4 * S} d={10 * S} x={cx(6.4, 6.7)} y={10.8 * S} fill="rgba(247,57,4,.3)" />
      {/* bed 21.5–33.5, 12 × 10.5, rails to 9.0 */}
      <Box w={len(21.5, 33.5)} h={3 * S} d={0.4 * S} x={cx(21.5, 33.5)} y={7.5 * S} z={5.25 * S} />
      <Box w={len(21.5, 33.5)} h={3 * S} d={0.4 * S} x={cx(21.5, 33.5)} y={7.5 * S} z={-5.25 * S} />
      <Box w={0.4 * S} h={3 * S} d={10.5 * S} x={cx(33.1, 33.5)} y={7.5 * S} />
      <Box w={0.4 * S} h={3 * S} d={10.5 * S} x={cx(21.5, 21.9)} y={7.5 * S} />
      {/* arm deck 13.5–21.5, 8 × 11, at 6.0 in */}
      <div style={{ ...P3D, transform: `translate3d(${cx(13.5, 21.5)}px, ${-6 * S}px, 0px)` }}>
        {withArm ? <Arm S={S * 0.62} withDeck /> : <Box w={8 * S} h={0.5 * S} d={11 * S} y={0.25 * S} fill="rgba(247,57,4,.12)" />}
      </div>
    </div>
  )
}

/** Standalone 5-DOF arm on its 8 × 11 in deck plate. */
export function RoboticArmModel({ scale = 11 }: { scale?: number }) {
  return (
    <div style={{ ...P3D, transform: `translateY(${scale * 4}px)` }}>
      <Keyframes />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: 16 * scale,
          height: 16 * scale,
          left: -8 * scale,
          top: -8 * scale,
          transform: 'rotateX(90deg) translateZ(-1px)',
          background: 'radial-gradient(circle, rgba(247,57,4,.4), transparent 65%)',
          filter: 'blur(6px)',
        }}
      />
      <Arm S={scale} withDeck />
    </div>
  )
}
