'use client'
import { motion, useReducedMotion } from 'framer-motion'
import { useApp } from './Providers'
import { Reveal, H2, Tilt3D } from './ui'

const ACCENTS = ['#ff4d4f', '#4aa8ff', '#5ee6c0']

export default function About() {
  const { t } = useApp()
  const reduce = useReducedMotion()

  const Card = ({ h, p, cls, i }: { h: string; p: string; cls: string; i: number }) => (
    <Reveal className={cls} delay={i * .12}>
      <Tilt3D className="h-full" max={7} scale={1.02} innerClassName="rounded-[26px]">
        <div className="glass relative h-full overflow-hidden rounded-[26px] p-6 sm:p-7">
          {/* animated gradient top border */}
          <motion.span
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 origin-left"
            style={{ background: `linear-gradient(90deg, ${ACCENTS[i % 3]}, transparent)` }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 1, delay: .25 + i * .12, ease: [.2, .7, .2, 1] }}
          />
          {/* soft glowing blob, drifts slowly */}
          {!reduce && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full blur-2xl"
              style={{ background: ACCENTS[i % 3], opacity: .16 }}
              animate={{ x: [0, 14, 0], y: [0, 12, 0], scale: [1, 1.12, 1] }}
              transition={{ duration: 7 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <div className="relative">
            <h3 className="mb-2.5 inline-block font-bold" style={{ color: ACCENTS[i % 3] }}>
              {t(h)}
              <motion.span
                aria-hidden
                className="mt-1 block h-0.5 rounded-full origin-left"
                style={{ background: ACCENTS[i % 3] }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: .7, delay: .45 + i * .12, ease: [.2, .7, .2, 1] }}
              />
            </h3>
            <p className="text-justify leading-8 text-mu">{t(p)}</p>
          </div>
        </div>
      </Tilt3D>
    </Reveal>
  )

  return (
    <section id="about" className="px-[6vw] py-28">
      <Reveal><H2>{t('aboutT')}</H2></Reveal>
      <div className="grid gap-4 sm:gap-5 md:grid-cols-12">
        <Card h="a1h" p="a1" cls="md:col-span-7" i={0} />
        <Card h="a2h" p="a2" cls="md:col-span-5 md:-mt-14" i={1} />
        <Card h="a3h" p="a3" cls="md:col-span-7 md:col-start-3" i={2} />
      </div>
    </section>
  )
}
