import { useEffect, useRef } from 'react'

interface Particle {
    x: number
    y: number
    vx: number
    vy: number
    color: string
    size: number
    alpha: number
    rotation: number
    rotationSpeed: number
    shape: 'circle' | 'rect' | 'triangle'
}

const COLORS = [
    '#f59e0b', '#fcd34d', '#7c3aed', '#9d5ff5',
    '#3b82f6', '#60a5fa', '#10b981', '#f472b6', '#fff'
]

function randomBetween(a: number, b: number) {
    return a + Math.random() * (b - a)
}

export function ConfettiCanvas({ active }: { active: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const particlesRef = useRef<Particle[]>([])
    const rafRef = useRef<number | null>(null)

    useEffect(() => {
        if (!active) return

        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        // Burst particles from center
        const cx = canvas.width / 2
        const cy = canvas.height / 2.2

        particlesRef.current = Array.from({ length: 140 }, () => {
            const angle = Math.random() * Math.PI * 2
            const speed = randomBetween(4, 18)
            return {
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - randomBetween(2, 6),
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                size: randomBetween(5, 12),
                alpha: 1,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: randomBetween(-0.15, 0.15),
                shape: (['circle', 'rect', 'triangle'] as const)[Math.floor(Math.random() * 3)],
            }
        })

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            let alive = false

            for (const p of particlesRef.current) {
                p.x += p.vx
                p.y += p.vy
                p.vy += 0.45  // gravity
                p.vx *= 0.99  // air drag
                p.alpha -= 0.013
                p.rotation += p.rotationSpeed

                if (p.alpha <= 0) continue
                alive = true

                ctx.save()
                ctx.globalAlpha = Math.max(0, p.alpha)
                ctx.fillStyle = p.color
                ctx.translate(p.x, p.y)
                ctx.rotate(p.rotation)

                if (p.shape === 'circle') {
                    ctx.beginPath()
                    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
                    ctx.fill()
                } else if (p.shape === 'rect') {
                    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
                } else {
                    ctx.beginPath()
                    ctx.moveTo(0, -p.size / 2)
                    ctx.lineTo(p.size / 2, p.size / 2)
                    ctx.lineTo(-p.size / 2, p.size / 2)
                    ctx.closePath()
                    ctx.fill()
                }
                ctx.restore()
            }

            if (alive) {
                rafRef.current = requestAnimationFrame(draw)
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height)
            }
        }

        rafRef.current = requestAnimationFrame(draw)

        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
        }
    }, [active])

    return (
        <canvas
            ref={canvasRef}
            className="confetti-canvas"
            aria-hidden="true"
        />
    )
}
