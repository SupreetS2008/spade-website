// Procedural playing-card art for the officer cards. Draws on an offscreen canvas
// and returns a PNG data URL (same-origin, so WebGL can sample it).
import { useEffect, useState } from 'react'

export interface CardArtOptions {
  rank: string
  name: string
  role: string
  branch: string
  back?: boolean
}

const W = 630
const H = 880
const ORANGE = '#F73904'
const INK = '#0B0B0B'
const cache = new Map<string, string>()

/** Traces a spade centred at (cx, cy) with total height h. */
function spadePath(ctx: CanvasRenderingContext2D, cx: number, cy: number, h: number) {
  const s = h / 100
  const x = (v: number) => cx + v * s
  const y = (v: number) => cy + (v - 50) * s
  ctx.beginPath()
  ctx.moveTo(x(0), y(0))
  ctx.bezierCurveTo(x(14), y(18), x(46), y(32), x(46), y(56))
  ctx.bezierCurveTo(x(46), y(72), x(30), y(80), x(18), y(76))
  ctx.bezierCurveTo(x(10), y(73), x(5), y(68), x(3), y(64))
  ctx.bezierCurveTo(x(5), y(80), x(10), y(92), x(20), y(100))
  ctx.lineTo(x(-20), y(100))
  ctx.bezierCurveTo(x(-10), y(92), x(-5), y(80), x(-3), y(64))
  ctx.bezierCurveTo(x(-5), y(68), x(-10), y(73), x(-18), y(76))
  ctx.bezierCurveTo(x(-30), y(80), x(-46), y(72), x(-46), y(56))
  ctx.bezierCurveTo(x(-46), y(32), x(-14), y(18), x(0), y(0))
  ctx.closePath()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function base(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = INK
  roundRect(ctx, 0, 0, W, H, 34)
  ctx.fill()
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H / 2, H * 0.7)
  g.addColorStop(0, 'rgba(247,57,4,0.16)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

function corner(ctx: CanvasRenderingContext2D, rank: string) {
  ctx.fillStyle = ORANGE
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = '700 72px "Bodoni Moda", Didot, serif'
  ctx.fillText(rank, 72, 118)
  spadePath(ctx, 72, 165, 52)
  ctx.fill()
}

function drawFront(ctx: CanvasRenderingContext2D, o: CardArtOptions) {
  base(ctx)

  // borders
  ctx.strokeStyle = 'rgba(247,57,4,0.85)'
  ctx.lineWidth = 2
  roundRect(ctx, 26, 26, W - 52, H - 52, 22)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.lineWidth = 1
  roundRect(ctx, 36, 36, W - 72, H - 72, 16)
  ctx.stroke()

  corner(ctx, o.rank)
  ctx.save()
  ctx.translate(W, H)
  ctx.rotate(Math.PI)
  corner(ctx, o.rank)
  ctx.restore()

  // central spade: glow + outline + dimension callouts
  const cy = 380
  ctx.save()
  ctx.shadowColor = 'rgba(247,57,4,0.8)'
  ctx.shadowBlur = 40
  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 9
  ctx.lineJoin = 'round'
  spadePath(ctx, W / 2, cy, 300)
  ctx.stroke()
  ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 1.5
  spadePath(ctx, W / 2, cy, 300)
  ctx.stroke()

  // big rank inside the spade
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 110px "Bodoni Moda", Didot, serif'
  ctx.fillText(o.rank, W / 2, cy + 20)

  // dimension line
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'

  // name + role
  ctx.fillStyle = '#fff'
  ctx.font = '600 50px "Bodoni Moda", Didot, serif'
  let size = 50
  while (ctx.measureText(o.name).width > W - 170 && size > 30) {
    size -= 2
    ctx.font = `600 ${size}px "Bodoni Moda", Didot, serif`
  }
  ctx.fillText(o.name, W / 2, 660)
  ctx.fillStyle = ORANGE
  ctx.font = '600 22px -apple-system, "Helvetica Neue", Arial, sans-serif'
  ctx.fillText(o.role.toUpperCase().split('').join(' '), W / 2, 714)

  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.font = '500 14px -apple-system, "Helvetica Neue", Arial, sans-serif'
  ctx.fillText('SPADE · TEXAS A&M', W / 2, 770)
}

function drawBack(ctx: CanvasRenderingContext2D) {
  base(ctx)
  ctx.save()
  roundRect(ctx, 30, 30, W - 60, H - 60, 20)
  ctx.clip()

  // diagonal lattice
  ctx.strokeStyle = 'rgba(247,57,4,0.28)'
  ctx.lineWidth = 1.5
  for (let i = -H; i < W + H; i += 36) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke()
  }
  // small spades at lattice nodes
  ctx.fillStyle = 'rgba(247,57,4,0.55)'
  for (let y = 48; y < H; y += 72) {
    for (let x = (y / 72) % 2 ? 66 : 30; x < W; x += 72) {
      spadePath(ctx, x, y, 16)
      ctx.fill()
    }
  }
  ctx.restore()

  // medallion
  ctx.fillStyle = INK
  ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 190, 250, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 176, 236, 0, 0, Math.PI * 2); ctx.stroke()

  // mirrored spades (court-card symmetry)
  ctx.save()
  ctx.shadowColor = 'rgba(247,57,4,0.9)'
  ctx.shadowBlur = 30
  ctx.fillStyle = ORANGE
  spadePath(ctx, W / 2, H / 2 - 95, 130)
  ctx.fill()
  ctx.translate(W / 2, H / 2 + 95)
  ctx.rotate(Math.PI)
  spadePath(ctx, 0, 0, 130)
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 44px "Bodoni Moda", Didot, serif'
  ctx.fillText('S P A D E', W / 2, H / 2)

  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 3
  roundRect(ctx, 30, 30, W - 60, H - 60, 20)
  ctx.stroke()
}

function render(o: CardArtOptions): string {
  const key = o.back ? '__back__' : `${o.rank}|${o.name}|${o.role}|${o.branch}`
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  if (o.back) drawBack(ctx)
  else drawFront(ctx, o)
  const url = canvas.toDataURL('image/png')
  cache.set(key, url)
  return url
}

let fontsReady: Promise<unknown> | null = null
function waitForFonts() {
  if (!fontsReady) {
    fontsReady = Promise.all([
      document.fonts.load('600 50px "Bodoni Moda"'),
      document.fonts.load('600 110px "Bodoni Moda"'),
    ])
      .catch(() => undefined)
      .then(() => document.fonts.ready)
  }
  return fontsReady
}

/** Synchronous draw (fonts may not be loaded yet). Memoized. */
export function makeCardArt(opts: CardArtOptions): string {
  return render(opts)
}

/** Draws after web fonts are ready. Memoized. */
export async function makeCardArtAsync(opts: CardArtOptions): Promise<string> {
  await waitForFonts()
  return render(opts)
}

/** React hook: returns a data URL once fonts are ready, '' until then. */
export function useCardArt(opts: CardArtOptions): string {
  const { rank, name, role, branch, back } = opts
  const [url, setUrl] = useState('')
  useEffect(() => {
    let alive = true
    makeCardArtAsync({ rank, name, role, branch, back }).then((u) => {
      if (alive) setUrl(u)
    })
    return () => {
      alive = false
    }
  }, [rank, name, role, branch, back])
  return url
}
