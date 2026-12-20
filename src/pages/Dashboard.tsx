import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Activity,
  ArrowRight,
  Beef,
  Calculator,
  Download,
  Droplet,
  Droplets,
  Flame,
  PencilLine,
  ShieldAlert,
  TrendingUp,
  Wheat,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import { ACTIVITY_LEVELS, FAT_PERCENT_LIMITS, GOAL_MAP, PROTEIN_PER_KG_LIMITS } from '@/lib/constants'
import { buildExport, downloadJSON } from '@/lib/storage'
import { formatDate, formatLiters, formatNumber } from '@/lib/utils'
import { todayISO } from '@/lib/validation'
import { PageContainer, PageHeader, SectionTitle } from '@/components/layout/PageHeader'
import { GlassCard } from '@/components/ui/GlassCard'
import { buttonVariants, GlassButton } from '@/components/ui/GlassButton'
import { GlassMetricCard } from '@/components/ui/GlassMetricCard'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { ProgressRing } from '@/components/ui/GlassProgress'
import { Badge, GlassSlider } from '@/components/ui/controls'
import { MacroDonut } from '@/components/charts/MacroDonut'
import { CalorieComparisonChart } from '@/components/charts/CalorieComparisonChart'
import { SupplementIntelligence } from '@/components/supplements/SupplementIntelligence'

const EXPLAINERS = [
  {
    title: 'Basal Metabolic Rate (BMR)',
    body: 'The estimated calories your body burns at complete rest just to keep essential organs functioning—breathing, circulation, and temperature control.',
  },
  {
    title: 'Total Daily Energy Expenditure (TDEE)',
    body: 'Your BMR multiplied by your activity level. Eating around this number typically maintains your current body weight over time.',
  },
  {
    title: 'Daily Calorie Target',
    body: 'Your TDEE adjusted for your fitness goal. A modest deficit supports steady fat loss; a lean surplus fuels training and muscle recovery.',
  },
  {
    title: 'Protein, Carbs & Fats',
    body: 'Protein supports muscle repair and satiety (4 kcal/g). Carbohydrates fuel high-intensity workouts and brain energy (4 kcal/g). Fats support hormones and vitamin absorption (9 kcal/g).',
  },
] as const

export default function Dashboard() {
  const { profile, results, progress, settings, updateProfile } = useApp()

  if (!profile || !results) {
    return (
      <PageContainer className="grid min-h-[70vh] place-items-center pb-16">
        <GlassCard variant="strong" padding="lg" className="max-w-lg text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/10 bg-accent/15 text-accent-soft">
            <Calculator className="size-7" aria-hidden />
          </span>
          <p className="eyebrow mt-6">No plan yet</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">
            Build your personalized dashboard
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Complete the four-step calculator to generate your BMR, TDEE, daily calories, macro targets, hydration estimate, and supplement gap analysis.
          </p>
          <Link to="/calculator" className={buttonVariants({ variant: 'primary', size: 'lg', className: 'mt-7' })}>
            Calculate my needs
            <ArrowRight />
          </Link>
        </GlassCard>
      </PageContainer>
    )
  }

  const goalMeta = GOAL_MAP[profile.goal]
  const activityMeta = ACTIVITY_LEVELS.find((a) => a.id === profile.activity)
  const deltaSign = results.adjustmentKcal > 0 ? '+' : results.adjustmentKcal < 0 ? '−' : ''
  const deltaAbs = Math.abs(results.adjustmentKcal)

  const handleExport = () => {
    const payload = buildExport({ profile, results, progress, settings })
    downloadJSON(payload, `nutriflow-plan-${todayISO()}.json`)
    toast.success('Nutrition plan exported as JSON')
  }

  return (
    <PageContainer className="space-y-12 pb-16">
      <PageHeader
        eyebrow={`Updated ${formatDate(results.calculatedAt)}`}
        title="Your nutrition dashboard"
        description={
          <>
            Tailored for <strong className="font-medium text-fg">{goalMeta.label.toLowerCase()}</strong> ·{' '}
            {activityMeta?.label ?? profile.activity} activity.
          </>
        }
        actions={
          <>
            <GlassButton variant="secondary" size="sm" onClick={handleExport}>
              <Download /> Export JSON
            </GlassButton>
            <Link to="/calculator" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
              <PencilLine /> Edit &amp; recalculate
            </Link>
          </>
        }
      />

      {/* Safety notices */}
      {(results.minimumApplied || results.proteinCapped) && (
        <div className="space-y-2">
          {results.minimumApplied && (
            <div className="flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning/10 p-4 text-sm text-warning">
              <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
              <p className="leading-relaxed">
                <strong>Minimum safety floor applied.</strong> Your calculated target was raised to avoid an overly aggressive calorie deficit. For lower intakes, work with a qualified healthcare professional.
              </p>
            </div>
          )}
          {results.proteinCapped && (
            <div className="flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning/10 p-4 text-sm text-warning">
              <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
              <p className="leading-relaxed">
                <strong>Protein adjusted to fit your calorie budget.</strong> Lower your fat percentage or review your calorie goal if you want more room for protein and carbohydrates.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Primary Energy Summary */}
      <motion.section
        aria-label="Daily energy summary"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="grid gap-4 lg:grid-cols-4"
      >
        <GlassCard variant="strong" interactive padding="lg" className="relative overflow-hidden lg:col-span-2">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent/25 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-muted">
              <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-accent/20 text-accent-soft" aria-hidden>
                <Flame className="size-4" />
              </span>
              Daily calorie target
            </span>
            <Badge tone={profile.goal === 'lose' ? 'accent' : profile.goal === 'gain' ? 'success' : 'neutral'}>
              {deltaAbs === 0 ? 'Maintenance' : `${deltaSign}${formatNumber(deltaAbs)} kcal vs TDEE`}
            </Badge>
          </div>
          <p className="relative mt-6 flex items-baseline gap-2.5">
            <AnimatedNumber value={results.calories} className="text-5xl font-semibold tracking-[-0.04em] text-fg sm:text-6xl" />
            <span className="font-mono text-base text-muted">kcal / day</span>
          </p>
          <p className="relative mt-3 max-w-md text-xs leading-relaxed text-muted">
            {profile.goal === 'lose' && `Includes a ${profile.adjustmentPercent}% deficit below your estimated maintenance energy.`}
            {profile.goal === 'maintain' && 'Aligned with your estimated Total Daily Energy Expenditure to support steady weight maintenance.'}
            {profile.goal === 'gain' && `Includes a ${profile.adjustmentPercent}% lean surplus above your estimated maintenance energy.`}
          </p>
        </GlassCard>

        <GlassMetricCard
          label="Basal Metabolic Rate"
          value={results.bmr}
          unit="kcal"
          icon={<Zap />}
          color="var(--color-muted)"
          info="Energy required at complete rest (Mifflin-St Jeor equation)."
          caption="Estimated resting energy burn per day."
        />

        <GlassMetricCard
          label="Maintenance (TDEE)"
          value={results.tdee}
          unit="kcal"
          icon={<Activity />}
          color="var(--color-accent-2)"
          info="Total Daily Energy Expenditure = BMR × activity multiplier."
          caption={`Activity multiplier ×${activityMeta?.multiplier ?? 1.2}.`}
        />
      </motion.section>

      {/* Macro Rings + Hydration */}
      <section aria-label="Macronutrients and hydration" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Protein',
            value: results.protein.grams,
            percent: results.protein.percent,
            kcal: results.protein.kcal,
            sub: `${results.proteinPerKg.toFixed(1)} g / kg body weight`,
            color: 'var(--color-protein)',
            icon: <Beef className="size-4" />,
          },
          {
            label: 'Carbohydrates',
            value: results.carbs.grams,
            percent: results.carbs.percent,
            kcal: results.carbs.kcal,
            sub: 'Remaining energy budget',
            color: 'var(--color-carbs)',
            icon: <Wheat className="size-4" />,
          },
          {
            label: 'Fats',
            value: results.fat.grams,
            percent: results.fat.percent,
            kcal: results.fat.kcal,
            sub: `${results.fatPercent}% of daily calories`,
            color: 'var(--color-fat)',
            icon: <Droplet className="size-4" />,
          },
        ].map((macro) => (
          <GlassCard key={macro.label} interactive className="flex flex-col items-center text-center">
            <div className="flex w-full items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-fg">
                <span style={{ color: macro.color }} aria-hidden>
                  {macro.icon}
                </span>
                {macro.label}
              </span>
              <span className="font-mono text-xs text-muted tabular">{macro.percent}%</span>
            </div>
            <ProgressRing
              value={macro.percent}
              color={macro.color}
              size={128}
              stroke={10}
              label={`${macro.label}: ${macro.value} grams (${macro.percent}% of calories)`}
              className="my-4"
            >
              <div>
                <p className="text-2xl font-semibold tracking-[-0.03em] text-fg tabular">
                  <AnimatedNumber value={macro.value} />
                  <span className="ms-0.5 text-sm font-normal text-muted">g</span>
                </p>
                <p className="font-mono text-[0.65rem] text-subtle tabular">{formatNumber(macro.kcal)} kcal</p>
              </div>
            </ProgressRing>
            <p className="text-xs text-muted">{macro.sub}</p>
          </GlassCard>
        ))}

        <GlassCard interactive className="flex flex-col items-center justify-between text-center">
          <div className="flex w-full items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-medium text-fg">
              <Droplets className="size-4 text-water" aria-hidden />
              Water intake
            </span>
            <span className="font-mono text-xs text-muted tabular">{formatNumber(results.waterMl)} ml</span>
          </div>
          <ProgressRing
            value={Math.min(100, (results.waterMl / 4000) * 100)}
            color="var(--color-water)"
            size={128}
            stroke={10}
            label={`Estimated water intake: ${formatLiters(results.waterMl)} liters per day`}
            className="my-4"
          >
            <div>
              <p className="text-2xl font-semibold tracking-[-0.03em] text-fg tabular">
                <AnimatedNumber value={results.waterMl / 1000} decimals={1} />
                <span className="ms-0.5 text-sm font-normal text-muted">L</span>
              </p>
              <p className="font-mono text-[0.65rem] text-subtle tabular">≈ {Math.round(results.waterMl / 250)} cups</p>
            </div>
          </ProgressRing>
          <p className="text-xs text-muted">Estimate based on weight &amp; activity.</p>
        </GlassCard>
      </section>

      {/* Charts + Live Macro Tuning */}
      <section className="grid gap-4 lg:grid-cols-12">
        <GlassCard padding="lg" className="lg:col-span-7">
          <h2 className="text-lg font-semibold tracking-tight text-fg">Macronutrient distribution</h2>
          <p className="mt-1 text-sm text-muted">Share of total daily calories coming from each macronutrient.</p>
          <div className="mt-6">
            <MacroDonut results={results} />
          </div>
        </GlassCard>

        <GlassCard padding="lg" className="flex flex-col justify-between lg:col-span-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-fg">Maintenance vs. goal</h2>
            <p className="mt-1 text-sm text-muted">How your target compares to resting and maintenance energy.</p>
          </div>
          <div className="mt-6">
            <CalorieComparisonChart results={results} goal={profile.goal} />
          </div>
          <Link
            to="/progress"
            className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-accent-2 hover:underline"
          >
            <TrendingUp className="size-3.5" aria-hidden />
            Track weight progress over time
          </Link>
        </GlassCard>
      </section>

      {/* Fine-tune Macro Sliders */}
      <GlassCard padding="lg">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-fg">Fine-tune your macro split</h2>
            <p className="mt-1 text-sm text-muted">
              Adjust protein per kg or dietary fat share; carbohydrates recalculate automatically to match your calorie target.
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <GlassSlider
            id="tune-protein"
            label="Protein target"
            min={PROTEIN_PER_KG_LIMITS.min}
            max={PROTEIN_PER_KG_LIMITS.max}
            step={0.1}
            value={results.proteinPerKg}
            onChange={(e) => updateProfile({ proteinPerKg: Number(e.target.value) })}
            valueLabel={`${results.proteinPerKg.toFixed(1)} g/kg (${results.protein.grams}g)`}
          />
          <GlassSlider
            id="tune-fat"
            label="Dietary fat share"
            min={FAT_PERCENT_LIMITS.min}
            max={FAT_PERCENT_LIMITS.max}
            step={1}
            value={results.fatPercent}
            onChange={(e) => updateProfile({ fatPercent: Number(e.target.value) })}
            valueLabel={`${results.fatPercent}% (${results.fat.grams}g)`}
          />
        </div>
      </GlassCard>

      {/* Plain-language explainer */}
      <section aria-labelledby="explainer-heading" className="space-y-6">
        <SectionTitle
          id="explainer-heading"
          eyebrow="In plain language"
          title="What these numbers mean"
          description="Use these targets as a flexible starting point. Real-world weight trends over 2–4 weeks are the best guide for adjustments."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {EXPLAINERS.map((exp) => (
            <GlassCard key={exp.title} variant="subtle">
              <h3 className="text-sm font-semibold text-fg">{exp.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{exp.body}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Supplement Intelligence */}
      <SupplementIntelligence proteinTarget={results.protein.grams} />
    </PageContainer>
  )
}
