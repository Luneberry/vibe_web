// Idol Photo — K-pop glitter particles
// Neon pink & mint sparkles float up, morphing between heart and starburst

function setup(cell) {
  const COUNT = 500
  const particles = []

  // K-pop palette: neon pink, mint, white, light pink
  const palette = ['#FF2D6B', '#00F5C4', '#ffffff', '#FF8FAB', '#7DF9FF', '#FFD6E0']

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random(),
      y: Math.random(),
      tx: Math.random(),
      ty: Math.random(),
      vx: 0,
      vy: 0,
      size: Math.random() * 2.5 + 0.5,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: Math.random() * 0.7 + 0.3,
      twinkleOffset: Math.random() * Math.PI * 2,
      isHeart: Math.random() < 0.3, // 30% are heart-shaped
    })
  }

  function genHeart() {
    particles.forEach((p, i) => {
      const t = (i / COUNT) * Math.PI * 2
      const x = 16 * Math.pow(Math.sin(t), 3)
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
      p.tx = 0.5 + x / 65
      p.ty = 0.5 + y / 65
    })
  }

  function genStar() {
    particles.forEach((p, i) => {
      const t = (i / COUNT) * Math.PI * 2
      const arm = i % 5
      const r = 0.05 + (arm % 2 === 0 ? 0.3 : 0.15) + Math.random() * 0.04
      p.tx = 0.5 + Math.cos(t) * r
      p.ty = 0.5 + Math.sin(t) * r
    })
  }

  function genFloat() {
    particles.forEach(p => {
      p.tx = 0.1 + Math.random() * 0.8
      p.ty = Math.random() * 0.6 // biased toward top (floating up)
    })
  }

  const shapes = [genHeart, genStar, genFloat]
  shapes[0]()

  cell.data.particles = particles
  cell.data.shapes = shapes
  cell.data.shapeIdx = 0
  cell.data.morphTimer = 0
}

function draw(ctx, world) {
  const { cellW, cellH, frame, myData } = world
  if (!myData) return
  const { particles, shapes } = myData

  // Dark background with trail
  ctx.fillStyle = 'rgba(10, 10, 20, 0.18)'
  ctx.fillRect(0, 0, cellW, cellH)

  // Soft pink vignette glow at center
  const grd = ctx.createRadialGradient(cellW / 2, cellH / 2, 0, cellW / 2, cellH / 2, cellW * 0.6)
  grd.addColorStop(0, 'rgba(255, 45, 107, 0.04)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, cellW, cellH)

  // Auto-morph every 200 frames
  myData.morphTimer++
  if (myData.morphTimer > 200) {
    myData.morphTimer = 0
    myData.shapeIdx = (myData.shapeIdx + 1) % shapes.length
    shapes[myData.shapeIdx]()
  }

  for (const p of particles) {
    // Spring toward target
    p.vx += (p.tx * cellW - p.x * cellW) * 0.025
    p.vy += (p.ty * cellH - p.y * cellH) * 0.025
    p.vx *= 0.9
    p.vy *= 0.9
    p.x += p.vx / cellW
    p.y += p.vy / cellH

    // Twinkle
    const twinkle = 0.5 + 0.5 * Math.sin(frame * 0.08 + p.twinkleOffset)
    ctx.globalAlpha = p.alpha * twinkle

    if (p.isHeart) {
      // Draw tiny heart
      const s = p.size * 0.9
      const px = p.x * cellW
      const py = p.y * cellH
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(px, py + s * 0.8)
      ctx.bezierCurveTo(px - s * 1.5, py - s * 0.5, px - s * 3, py + s * 0.5, px, py + s * 2.5)
      ctx.bezierCurveTo(px + s * 3, py + s * 0.5, px + s * 1.5, py - s * 0.5, px, py + s * 0.8)
      ctx.fill()
    } else {
      // Draw circle dot
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x * cellW, p.y * cellH, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.globalAlpha = 1

  // Subtle label
  ctx.fillStyle = 'rgba(255, 143, 171, 0.15)'
  ctx.font = `${cellH * 0.038}px sans-serif`
  ctx.textAlign = 'center'
  const labels = ['heart', 'star', 'float']
  ctx.fillText(labels[myData.shapeIdx], cellW / 2, cellH - 8)
}
