import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  FlaskConical,
  Lock,
  PieChart,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionTitle } from '@/components/layout/PageHeader'
import { HeroVisual } from '@/components/home/HeroVisual'

const FEATURES = [
  {
    icon: Calculator,
    color: 'var(--color-accent-2)',
    title: 'Smart Calorie Calculator',
    description:
      'Mifflin-St Jeor BMR and activity-adjusted TDEE with transparent formulas, configurable deficits or surpluses, and sensible safety floors.',
  },
  {
    icon: PieChart,
    color: 'var(--color-protein)',
    title: 'Personalized Macronutrients',
    description:
      'Protein anchored to your body weight and training volume, healthy fat share, and carbohydrates filling the exact remaining energy budget.',
  },
  {
    icon: Target,
    color: 'var(--color-success)',
    title: 'Fitness Goal Optimization',
    description:
      'Switch between losing weight, maintaining, or building muscle—with live calorie deltas, hydration estimates, and progress tracking.',
  },
  {
    icon: FlaskConical,
    color: 'var(--color-warning)',
    title: 'Supplement Intelligence',
    description:
      'See the gap between your daily protein target and whole-food intake, plus neutral, evidence-based context on whey, plant protein, and creatine.',
  },
] as const

const STEPS = [
  {
    number: '01',
    icon: SlidersHorizontal,
    title: 'Enter your body information',
    description: 'Share your age, height, weight, and the biological equation to use in metric or imperial units.',
  },
  {
    number: '02',
    icon: TrendingUp,
    title: 'Choose your fitness objective',
    description: 'Match your activity level and pick a conservative deficit, maintenance, or lean surplus.',
  },
  {
    number: '03',
    icon: Sparkles,
    title: 'Discover your personalized plan',
    description: 'Get your daily calories, macro breakdown, hydration estimate, and optional supplement guidance instantly.',
  },
] as const

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function Home() {
  const { t } = useI18n()
  const { results } = useApp()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null
    if (!state?.scrollTo) return
    const timer = setTimeout(() => {
      document.getElementById(state.scrollTo!)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      navigate('.', { replace: true, state: null })
    }, 80)
    return () => clearTimeout(timer)
  }, [location.state, navigate])

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="overflow-x-clip">
      {/* -------------------------------------------------------------------- */}
      {/*                                 Hero                                 */}
      {/* -------------------------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-36 lg:pt-40">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
            <p className="eyebrow mb-5">{t('hero.eyebrow')}</p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-fg sm:text-5xl lg:text-[3.75rem]">
              {t('hero.title')}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{t('hero.subtitle')}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/calculator" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                {t('hero.primaryCta')}
                <ArrowRight />
              </Link>
              <button type="button" onClick={scrollToFeatures} className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
                {t('hero.secondaryCta')}
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-success" aria-hidden />
                {t('hero.note')}
              </span>
              {results && (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1 font-medium text-fg underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white/60"
                >
                  Open your saved plan
                  <ChevronRight className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          </motion.div>

          <HeroVisual />
        </div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/*                               Features                               */}
      {/* -------------------------------------------------------------------- */}
      <section id="features" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionTitle
          eyebrow="Capabilities"
          title="Everything you need to build a clear nutrition strategy"
          description="Transparent equations, real-time recalculations, and private progress tracking—without clutter or guesswork."
        />

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 grid gap-4 sm:grid-cols-2"
        >
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <motion.div key={feature.title} variants={item}>
                <GlassCard interactive padding="lg" className="flex h-full flex-col">
                  <span
                    className="grid size-11 place-items-center rounded-xl border border-white/10"
                    style={{ background: `color-mix(in oklab, ${feature.color} 15%, transparent)`, color: feature.color }}
                    aria-hidden
                  >
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em] text-fg">{feature.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{feature.description}</p>
                </GlassCard>
              </motion.div>
            )
          })}
        </motion.div>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/*                             How it works                             */}
      {/* -------------------------------------------------------------------- */}
      <section id="how-it-works" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionTitle
          eyebrow="How it works"
          title="From measurements to daily targets in three steps"
          description="No account wall and no endless onboarding. Complete the guided calculator in under two minutes."
        />

        <motion.ol
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 grid gap-4 md:grid-cols-3"
        >
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <motion.li key={step.number} variants={item}>
                <GlassCard variant="subtle" padding="lg" className="flex h-full flex-col">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.16em] text-muted">{step.number}</span>
                    <span className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-fg/80" aria-hidden>
                      <Icon className="size-4" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-semibold tracking-[-0.02em] text-fg">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.description}</p>
                </GlassCard>
              </motion.li>
            )
          })}
        </motion.ol>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/*                           About / Methodology                        */}
      {/* -------------------------------------------------------------------- */}
      <section id="about" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <GlassCard padding="lg" className="overflow-hidden">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="eyebrow mb-3">About &amp; methodology</p>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">
                Grounded equations, kept strictly on your device
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                NutriFlow uses the Mifflin-St Jeor equation—one of the most widely validated resting energy formulas—paired with
                standard activity multipliers and configurable, conservative calorie adjustments. Your personal measurements stay in
                your browser&rsquo;s local storage and are never sent to a server.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <Lock className="size-3.5 text-accent-2" aria-hidden />
                  100% client-side storage
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <ShieldCheck className="size-3.5 text-success" aria-hidden />
                  Safety floor checks built in
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="rounded-2xl border border-white/[0.07] bg-ink-950/40 p-4">
                <p className="text-subtle">Male BMR</p>
                <p className="mt-2 leading-relaxed text-fg/90">10W + 6.25H − 5A + 5</p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-ink-950/40 p-4">
                <p className="text-subtle">Female BMR</p>
                <p className="mt-2 leading-relaxed text-fg/90">10W + 6.25H − 5A − 161</p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-ink-950/40 p-4">
                <p className="text-subtle">Protein / Carbs</p>
                <p className="mt-2 text-fg/90">4 kcal per gram</p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-ink-950/40 p-4">
                <p className="text-subtle">Dietary Fat</p>
                <p className="mt-2 text-fg/90">9 kcal per gram</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* -------------------------------------------------------------------- */}
      {/*                               Final CTA                              */}
      {/* -------------------------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <GlassCard variant="strong" padding="lg" className="relative overflow-hidden py-14 text-center sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-64 w-3/4 rounded-full bg-[radial-gradient(closest-side,rgb(139_92_246/0.28),transparent)] blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-[-0.035em] text-fg sm:text-4xl">
              Your fitness journey starts with understanding your body.
            </h2>
            <p className="mt-4 text-base text-muted sm:text-lg">
              Build your personalized daily target in minutes and adjust it anytime as your weight and training evolve.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/calculator" className={cn(buttonVariants({ variant: 'light', size: 'lg' }))}>
                {t('hero.primaryCta')}
                <ArrowRight />
              </Link>
              <Link to="/progress" className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }))}>
                Open Progress Tracker
              </Link>
            </div>
          </div>
        </GlassCard>
      </section>
    </div>
  )
}
