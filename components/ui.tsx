'use client'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { CSSProperties, PointerEvent as RPointerEvent, ReactNode, useCallback, useEffect, useRef } from 'react'
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-12%' }} transition={{ duration: .8, delay, ease: [.2, .7, .2, 1] }}>{children}</motion.div>
}
export function Magnetic({ children }: { children: ReactNode }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 15 }), sy = useSpring(y, { stiffness: 200, damping: 15 })
  return (
    <motion.div className="inline-block" style={{ x: sx, y: sy }}
      onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * .25); y.set((e.clientY - r.top - r.height / 2) * .25) }}
      onMouseLeave={() => { x.set(0); y.set(0) }}>{children}</motion.div>
  )
}
export const H2 = ({ children }: { children: ReactNode }) => <h2 className="mb-8 text-[clamp(2rem,6vw,4rem)] font-extrabold leading-[1.1] tracking-tight">{children}</h2>

/* ---------- 3D tilt card: follows the mouse with spring physics + light glare ---------- */
export function Tilt3D({
  children, className = '', innerClassName = '', max = 9, scale = 1.02, glare = true,
}: { children: ReactNode; className?: string; innerClassName?: string; max?: number; scale?: number; glare?: boolean }) {
  const reduce = useReducedMotion()
  const rx = useMotionValue(0), ry = useMotionValue(0)
  const sx = useSpring(rx, { stiffness: 170, damping: 18, mass: 0.5 })
  const sy = useSpring(ry, { stiffness: 170, damping: 18, mass: 0.5 })
  const gx = useMotionValue(50), gy = useMotionValue(50)
  const gop = useMotionValue(0)
  const gopS = useSpring(gop, { stiffness: 220, damping: 26 })
  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(255,255,255,.16), transparent 62%)`

  const move = (e: RPointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((0.5 - px) * max * 2)
    rx.set((py - 0.5) * max * 2)
    gx.set(px * 100); gy.set(py * 100); gop.set(1)
  }
  const leave = () => { rx.set(0); ry.set(0); gx.set(50); gy.set(50); gop.set(0) }

  return (
    <div className={`[perspective:1100px] ${className}`} onPointerMove={move} onPointerLeave={leave}>
      <motion.div
        className={`relative h-full w-full ${innerClassName}`}
        style={{ rotateX: sx, rotateY: sy, transformStyle: 'preserve-3d' }}
        whileHover={{ scale: reduce ? 1 : scale }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {children}
        {glare && !reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
            style={{ backgroundImage: glareBg, opacity: gopS }}
          />
        )}
      </motion.div>
    </div>
  )
}

/* ---------- Scroll parallax: element drifts as it crosses the viewport ---------- */
export function Parallax({
  children, className = '', y = 60, style,
}: { children: ReactNode; className?: string; y?: number; style?: CSSProperties }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const off = useMotionValue(0)
  const my = useSpring(off, { stiffness: 90, damping: 24, mass: 0.4 })

  const update = useCallback(() => {
    const el = ref.current
    if (!el || reduce) return
    const r = el.getBoundingClientRect()
    const dist = r.top + r.height / 2 - window.innerHeight / 2
    const p = Math.max(-1, Math.min(1, -dist / window.innerHeight))
    off.set(p * y)
  }, [reduce, y, off])

  useEffect(() => {
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  if (reduce) return <div className={className} style={style}>{children}</div>
  return <motion.div ref={ref} className={className} style={{ y: my, ...style }}>{children}</motion.div>
}
