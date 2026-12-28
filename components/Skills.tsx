'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useApp } from './Providers'
import { Reveal, H2, Tilt3D } from './ui'
import { SKILLS } from '@/lib/data'

/** Count a number up from 0 to target once it scrolls into view. */
function useCountUp(target: number, active: boolean) {
  const [v, setV] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!active) return
    if (reduce) { setV(target); return }
    let raf = 0, start = 0
    const dur = 1400
    const tick = (t: number) => {
      if (!start) start = t
      const p = Math.min(1, (t - start) / dur)
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, target, reduce])
  return v
}

function SkillCard({ n, d, i }: { n: string; d: number; i: number }) {
  const reduce = useReducedMotion()
  const [lv, setLv] = useState<Record<string, number>>({})
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-8%' })
  useEffect(() => { try { setLv(JSON.parse(localStorage.getItem('lv') || '{}')) } catch {} }, [])
  const v = lv[n] ?? d
  const shown = useCountUp(v, inView)

  return (
    <Reveal delay={(i % 4) * .07}>
      <Tilt3D max={8} scale={1.03} innerClassName="rounded-[26px]">
        <motion.div
          ref={ref}
          whileHover={{ y: -6 }}
          initial={{ boxShadow: '0 0 0 0 rgba(0,0,0,0)' }}
          animate={inView ? { boxShadow: ['0 0 0 0 rgba(0,0,0,0)', '0 8px 30px -12px var(--ac)', '0 0 0 0 rgba(0,0,0,0)'] } : {}}
          transition={{ duration: 2.2, delay: (i % 4) * .12, ease: 'easeInOut' }}
          className="glass grid gap-3 rounded-[26px] p-4 sm:gap-3.5 sm:p-5"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[15px] font-semibold sm:text-base">{n}</span>
            <small className="font-bold tabular-nums text-ac">{shown}<span className="text-mu">%</span></small>
          </div>
          <div className="relative h-2 overflow-hidden rounded-full bg-[var(--bd)]">
            <motion.i
              initial={{ width: 0 }}
              animate={inView ? { width: `${v}%` } : { width: 0 }}
              transition={{ duration: 1.3, delay: (i % 4) * .09, ease: [.2, .7, .2, 1] }}
              className="block h-full rounded-full bg-gradient-to-r from-ac to-ac2"
            />
            {!reduce && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-white/45 to-transparent"
                initial={{ x: '-120%' }}
                animate={inView ? { x: ['-120%', '420%'] } : {}}
                transition={{ duration: 1.6, delay: .5 + (i % 4) * .09, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
              />
            )}
          </div>
        </motion.div>
      </Tilt3D>
    </Reveal>
  )
}

export default function Skills() {
  const { t } = useApp()
  return (
    <section id="skills" className="px-[6vw] py-28">
      <Reveal><H2>{t('skillsT')}</H2></Reveal>
      <p className="-mt-4 mb-6 text-sm text-mu">{t('skillNote')}</p>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
        {SKILLS.map(([n, d], i) => <SkillCard key={n} n={n} d={d} i={i} />)}
      </div>
    </section>
  )
}
