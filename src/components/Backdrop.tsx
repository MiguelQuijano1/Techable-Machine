import { useEffect, useRef } from 'react'

interface BackdropProps {
  /** true cuando hay un objeto detectado: la red se acelera y brilla */
  energized: boolean
}

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

interface Packet {
  a: number
  b: number
  t: number
  speed: number
}

const LINK = 150
const GREEN = '45,255,143'
const LIME = '184,255,90'

export default function Backdrop({ energized }: BackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const energizedRef = useRef(energized)

  useEffect(() => {
    energizedRef.current = energized
  }, [energized])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let nodes: Node[] = []
    let packets: Packet[] = []
    let boost = 0
    let raf = 0
    const pointer = { x: -9999, y: -9999 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(90, Math.max(30, Math.round((w * h) / 15000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.4 + 0.8,
      }))
      packets = []
    }

    const draw = () => {
      boost += ((energizedRef.current ? 1 : 0) - boost) * 0.05
      const speed = reduced ? 0 : 1 + boost * 2.4
      ctx.clearRect(0, 0, w, h)

      // Movimiento de los nodos (el puntero los empuja suavemente)
      for (const n of nodes) {
        n.x += n.vx * speed
        n.y += n.vy * speed
        if (n.x < 0 || n.x > w) n.vx *= -1
        if (n.y < 0 || n.y > h) n.vy *= -1
        const dx = n.x - pointer.x
        const dy = n.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 14400) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / 120) * 0.7
          n.x += (dx / d) * f
          n.y += (dy / d) * f
        }
      }

      // Conexiones
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < LINK * LINK) {
            const k = 1 - Math.sqrt(d2) / LINK
            ctx.strokeStyle = `rgba(${GREEN},${k * (0.14 + boost * 0.32)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Nodos
      ctx.fillStyle = `rgba(${GREEN},${0.5 + boost * 0.4})`
      for (const n of nodes) {
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (reduced) return

      // Paquetes de datos que viajan entre nodos cercanos
      if (packets.length < 16 && Math.random() < 0.05 + boost * 0.15) {
        const a = Math.floor(Math.random() * nodes.length)
        const near: number[] = []
        for (let j = 0; j < nodes.length; j++) {
          if (j === a) continue
          const dx = nodes[a].x - nodes[j].x
          const dy = nodes[a].y - nodes[j].y
          if (dx * dx + dy * dy < LINK * LINK) near.push(j)
        }
        if (near.length) {
          packets.push({ a, b: near[Math.floor(Math.random() * near.length)], t: 0, speed: 0.012 + Math.random() * 0.012 })
        }
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]
        p.t += p.speed * (1 + boost)
        if (p.t >= 1) {
          packets.splice(i, 1)
          continue
        }
        const a = nodes[p.a]
        const b = nodes[p.b]
        const x = a.x + (b.x - a.x) * p.t
        const y = a.y + (b.y - a.y) * p.t
        ctx.fillStyle = `rgba(${LIME},0.18)`
        ctx.beginPath()
        ctx.arc(x, y, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(${LIME},0.95)`
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = () => {
      draw()
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    if (reduced) draw()
    else loop()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="backdrop" aria-hidden="true">
      <span className="orb orb-a" />
      <span className="orb orb-b" />
      <span className="orb orb-c" />
      <canvas ref={canvasRef} className="backdrop-canvas" />
    </div>
  )
}


