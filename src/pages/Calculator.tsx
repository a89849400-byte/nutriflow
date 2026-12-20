import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bike,
  Check,
  Dumbbell,
  Flame,
  Footprints,
  Scale,
  ShieldCheck,
  Sofa,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import { ACTIVITY_LEVELS, DIET_APPROACHES, GOALS, GOAL_MAP, INPUT_LIMITS } from '@/lib/constants'
import { calculateNutrition } from '@/lib/calculations'
import { formatFeetInches, heightUnit, toDisplayHeight, toDisplayWeight, weightUnit } from '@/lib/units'
import {
  createCalculatorSchema,
  formValuesToMetric,
  STEP_FIELDS,
  toOptionalNumber,
  type CalculatorFormValues,
} from '@/lib/validation'
import { formatNumber } from '@/lib/utils'
import type { ActivityLevel, DietApproach, Goal, UserProfile } from '@/types'
import { PageContainer, PageHeader } from '@/components/layout/PageHeader'
import { GlassCard } from '@/components/ui/GlassCard'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassInput, GlassTextarea } from '@/components/ui/GlassInput'
import { GlassSelect } from '@/components/ui/GlassSelect'
import { Badge, GlassSlider, OptionCard, Segmented } from '@/components/ui/controls'
import { StepIndicator, type StepMeta } from '@/components/calculator/StepIndicator'

const STEPS: readonly StepMeta[] = [
  { title: 'Personal information', short: 'Personal' },
  { title: 'Activity level', short: 'Activity' },
  { title: 'Fitness objective', short: 'Objective' },
  { title: 'Additional details & review', short: 'Review' },
]

const ACTIVITY_ICONS: Record<ActivityLevel, React.ReactNode> = {
  sedentary: <Sofa />,
  light: <Footprints />,
  moderate: <Bike />,
  very: <Dumbbell />,
  extra: <Zap />,
}

const GOAL_ICONS: Record<Goal, React.ReactNode> = {
  lose: <TrendingDown />,
  maintain: <Scale />,
  gain: <TrendingUp />,
}

export default function Calculator() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { profile, settings, saveProfile, updateSettings } = useApp()
  const units = settings.units
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)

  const schema = useMemo(() => createCalculatorSchema(units), [units])

  const defaultValues = useMemo<CalculatorFormValues>(
    () => ({
      age: profile?.age ?? ('' as unknown as number),
      sex: profile?.sex ?? 'male',
      height: profile ? toDisplayHeight(profile.heightCm, units) : ('' as unknown as number),
      weight: profile ? toDisplayWeight(profile.weightKg, units) : ('' as unknown as number),
      activity: profile?.activity ?? 'moderate',
      goal: profile?.goal ?? 'maintain',
      adjustmentPercent: profile ? profile.adjustmentPercent : GOAL_MAP.maintain.range.default,
      trainingDays: profile?.trainingDays,
      dietApproach: profile?.dietApproach ?? 'balanced',
      foodPreferences: profile?.foodPreferences ?? '',
      foodProteinEstimate: profile?.foodProteinEstimate,
    }),
    // Only seed once on mount; unit toggles convert live fields explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const {
    register,
    handleSubmit,
    trigger,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<CalculatorFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onTouched',
  })

  const watched = useWatch({ control })
  const currentGoal = (watched.goal ?? 'maintain') as Goal
  const goalMeta = GOAL_MAP[currentGoal]
  const currentAdjustment = Number.isFinite(watched.adjustmentPercent) ? (watched.adjustmentPercent as number) : goalMeta.range.default

  const handleUnitChange = (next: 'metric' | 'imperial') => {
    if (next === units) return
    const h = Number(getValues('height'))
    const w = Number(getValues('weight'))
    if (Number.isFinite(h) && h > 0) {
      const cm = units === 'metric' ? h : h * 2.54
      setValue('height', toDisplayHeight(cm, next), { shouldValidate: false })
    }
    if (Number.isFinite(w) && w > 0) {
      const kg = units === 'metric' ? w : w * 0.45359237
      setValue('weight', toDisplayWeight(kg, next), { shouldValidate: false })
    }
    updateSettings({ units: next })
  }

  const selectGoal = (next: Goal) => {
    setValue('goal', next, { shouldValidate: true })
    setValue('adjustmentPercent', GOAL_MAP[next].range.default, { shouldValidate: true })
  }

  const scrollCardTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goNext = async () => {
    const fields = STEP_FIELDS[step]
    const valid = await trigger(fields as (keyof CalculatorFormValues)[])
    if (!valid) {
      toast.error('Please review the highlighted fields before continuing.')
      return
    }
    setDirection(1)
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
    scrollCardTop()
  }

  const goBack = () => {
    setDirection(-1)
    setStep((s) => Math.max(0, s - 1))
    scrollCardTop()
  }

  const jumpTo = (target: number) => {
    if (target >= step) return
    setDirection(-1)
    setStep(target)
    scrollCardTop()
  }

  const preview = useMemo(() => {
    const age = Number(watched.age)
    const height = Number(watched.height)
    const weight = Number(watched.weight)
    if (!Number.isFinite(age) || age < INPUT_LIMITS.age.min || !Number.isFinite(height) || height <= 0 || !Number.isFinite(weight) || weight <= 0) {
      return null
    }
    const metric = formValuesToMetric(
      {
        ...(watched as CalculatorFormValues),
        age,
        height,
        weight,
        sex: watched.sex ?? 'male',
        activity: watched.activity ?? 'moderate',
        goal: currentGoal,
        adjustmentPercent: currentAdjustment,
      },
      units,
    )
    const draft: UserProfile = {
      age,
      sex: watched.sex ?? 'male',
      heightCm: metric.heightCm,
      weightKg: metric.weightKg,
      activity: watched.activity ?? 'moderate',
      goal: currentGoal,
      adjustmentPercent: currentAdjustment,
      trainingDays: toOptionalNumber(watched.trainingDays),
      dietApproach: watched.dietApproach,
      foodPreferences: watched.foodPreferences,
      foodProteinEstimate: toOptionalNumber(watched.foodProteinEstimate),
      proteinPerKg: profile?.proteinPerKg,
      fatPercent: profile?.fatPercent,
      targetWeightKg: profile?.targetWeightKg,
    }
    try {
      return calculateNutrition(draft)
    } catch {
      return null
    }
  }, [watched, currentGoal, currentAdjustment, units, profile?.proteinPerKg, profile?.fatPercent, profile?.targetWeightKg])

  const onSubmit = (values: CalculatorFormValues) => {
    const metric = formValuesToMetric(values, units)
    const next: UserProfile = {
      age: values.age,
      sex: values.sex,
      heightCm: metric.heightCm,
      weightKg: metric.weightKg,
      activity: values.activity,
      goal: values.goal,
      adjustmentPercent: values.goal === 'maintain' ? 0 : values.adjustmentPercent,
      trainingDays: values.trainingDays,
      dietApproach: values.dietApproach,
      foodPreferences: values.foodPreferences?.trim() || undefined,
      foodProteinEstimate: values.foodProteinEstimate,
      proteinPerKg: profile?.proteinPerKg,
      fatPercent: profile?.fatPercent,
      targetWeightKg: profile?.targetWeightKg,
    }
    saveProfile(next)
    toast.success('Nutrition plan calculated', { description: 'Your personalized dashboard is ready.' })
    navigate('/dashboard')
  }

  const hu = heightUnit(units)
  const wu = weightUnit(units)

  return (
    <PageContainer className="max-w-3xl pb-16">
      <PageHeader
        eyebrow="Personalized calculator"
        title={profile ? 'Update your nutrition plan' : 'Calculate your daily needs'}
        description="Four short steps powered by the Mifflin-St Jeor equation. Everything stays private in your browser."
        actions={
          <Segmented
            label="Measurement units"
            value={units}
            onChange={handleUnitChange}
            options={[
              { value: 'metric', label: 'Metric' },
              { value: 'imperial', label: 'Imperial' },
            ]}
          />
        }
      />

      <GlassCard variant="strong" padding="lg" className="mt-10 overflow-hidden">
        <StepIndicator steps={STEPS} current={step} onStepClick={jumpTo} />

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduce ? false : { opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* -------------------- STEP 1: PERSONAL -------------------- */}
              {step === 0 && (
                <>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Personal information</h2>
                    <p className="mt-1 text-sm text-muted">
                      Used to estimate your Basal Metabolic Rate (BMR)—the energy your body uses at complete rest.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-sm font-medium text-fg/90">Biological sex for the metabolic equation</span>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <OptionCard
                        {...register('sex')}
                        value="male"
                        checked={watched.sex === 'male'}
                        title="Male equation"
                        description="10W + 6.25H − 5A + 5"
                      />
                      <OptionCard
                        {...register('sex')}
                        value="female"
                        checked={watched.sex === 'female'}
                        title="Female equation"
                        description="10W + 6.25H − 5A − 161"
                      />
                    </div>
                    {errors.sex && (
                      <p role="alert" className="text-xs text-danger">
                        {errors.sex.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-3">
                    <GlassInput
                      label="Age"
                      type="number"
                      inputMode="numeric"
                      placeholder="28"
                      suffix="yrs"
                      error={errors.age?.message}
                      {...register('age', { setValueAs: toOptionalNumber })}
                    />
                    <GlassInput
                      label="Height"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      placeholder={units === 'metric' ? '178' : '70'}
                      suffix={hu}
                      hint={
                        units === 'imperial' && Number(watched.height) > 0
                          ? `≈ ${formatFeetInches(Number(watched.height))}`
                          : undefined
                      }
                      error={errors.height?.message}
                      {...register('height', { setValueAs: toOptionalNumber })}
                    />
                    <GlassInput
                      label="Current weight"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      placeholder={units === 'metric' ? '76' : '168'}
                      suffix={wu}
                      error={errors.weight?.message}
                      {...register('weight', { setValueAs: toOptionalNumber })}
                    />
                  </div>
                </>
              )}

              {/* -------------------- STEP 2: ACTIVITY -------------------- */}
              {step === 1 && (
                <>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Activity level</h2>
                    <p className="mt-1 text-sm text-muted">
                      Choose the option that best reflects a typical week, including daily movement and structured exercise.
                    </p>
                  </div>
                  <div className="grid gap-3">
                    {ACTIVITY_LEVELS.map((level) => (
                      <OptionCard
                        key={level.id}
                        {...register('activity')}
                        value={level.id}
                        checked={watched.activity === level.id}
                        icon={ACTIVITY_ICONS[level.id]}
                        title={level.label}
                        description={level.description}
                        meta={`×${level.multiplier}`}
                      />
                    ))}
                  </div>
                  {errors.activity && (
                    <p role="alert" className="text-xs text-danger">
                      {errors.activity.message}
                    </p>
                  )}
                </>
              )}

              {/* -------------------- STEP 3: OBJECTIVE ------------------- */}
              {step === 2 && (
                <>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Fitness objective</h2>
                    <p className="mt-1 text-sm text-muted">
                      Select your primary goal. Conservative adjustments are easier to sustain and better protect lean mass.
                    </p>
                  </div>
                  <div className="grid gap-3">
                    {GOALS.map((goal) => (
                      <OptionCard
                        key={goal.id}
                        name="goal"
                        value={goal.id}
                        checked={currentGoal === goal.id}
                        onChange={() => selectGoal(goal.id)}
                        icon={GOAL_ICONS[goal.id]}
                        title={goal.label}
                        description={goal.description}
                        meta={goal.id === 'maintain' ? '0%' : `${goal.id === 'lose' ? '−' : '+'}${goal.range.min}–${goal.range.max}%`}
                      />
                    ))}
                  </div>

                  {currentGoal !== 'maintain' && (
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
                      <GlassSlider
                        id="adjustment-slider"
                        label={currentGoal === 'lose' ? 'Conservative calorie deficit' : 'Lean calorie surplus'}
                        min={goalMeta.range.min}
                        max={goalMeta.range.max}
                        step={goalMeta.range.step}
                        value={currentAdjustment}
                        onChange={(e) => setValue('adjustmentPercent', Number(e.target.value), { shouldValidate: true })}
                        valueLabel={`${currentGoal === 'lose' ? '−' : '+'}${currentAdjustment}%`}
                      />
                      <div className="mt-3 flex items-center justify-between text-xs text-muted">
                        <span>{currentGoal === 'lose' ? 'Slower & easier (−10%)' : 'Leaner (+5%)'}</span>
                        {preview && (
                          <span className="font-mono text-fg tabular">
                            {formatNumber(preview.calories)} kcal/day
                            {preview.minimumApplied && ' (safety floor)'}
                          </span>
                        )}
                        <span>{currentGoal === 'lose' ? 'Faster (−20%)' : 'Faster (+10%)'}</span>
                      </div>
                      {preview?.minimumApplied && (
                        <p className="mt-3 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 p-3 text-xs leading-relaxed text-warning">
                          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                          Minimum calorie safety floor applied. NutriFlow avoids overly aggressive targets without medical supervision.
                        </p>
                      )}
                      {errors.adjustmentPercent && (
                        <p role="alert" className="mt-2 text-xs text-danger">
                          {errors.adjustmentPercent.message}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* ---------------- STEP 4: OPTIONAL & REVIEW --------------- */}
              {step === 3 && (
                <>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Additional details &amp; review</h2>
                    <p className="mt-1 text-sm text-muted">
                      These fields are optional and refine your protein recommendation and supplement gap estimate.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <GlassInput
                      label="Training frequency"
                      optional
                      type="number"
                      inputMode="numeric"
                      placeholder="4"
                      suffix="days/wk"
                      hint="≥ 3 sessions/week nudges protein slightly higher."
                      error={errors.trainingDays?.message}
                      {...register('trainingDays', { setValueAs: toOptionalNumber })}
                    />
                    <GlassSelect
                      label="Preferred dietary approach"
                      optional
                      options={DIET_APPROACHES.map((d) => ({ value: d.id, label: d.label }))}
                      error={errors.dietApproach?.message}
                      {...register('dietApproach', {
                        setValueAs: (v) => (v === '' ? undefined : (v as DietApproach)),
                      })}
                    />
                  </div>

                  <GlassInput
                    label="Estimated daily protein from food"
                    optional
                    type="number"
                    inputMode="numeric"
                    placeholder="110"
                    suffix="g"
                    hint="Used in Supplement Intelligence to show whether protein powder is even needed."
                    error={errors.foodProteinEstimate?.message}
                    {...register('foodProteinEstimate', { setValueAs: toOptionalNumber })}
                  />

                  <GlassTextarea
                    label="Food preferences or notes"
                    optional
                    placeholder="e.g. Mediterranean meals, lactose-free, no shellfish..."
                    error={errors.foodPreferences?.message}
                    {...register('foodPreferences')}
                  />

                  {/* Summary card */}
                  <div className="rounded-2xl border border-white/[0.08] bg-ink-950/45 p-5">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-fg">
                        <Activity className="size-4 text-accent-2" aria-hidden />
                        Summary before calculation
                      </span>
                      {preview && (
                        <Badge tone="accent" className="tabular">
                          <Flame className="size-3" aria-hidden />
                          Est. {formatNumber(preview.calories)} kcal/day
                        </Badge>
                      )}
                    </div>
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-subtle">Age / Equation</dt>
                        <dd className="mt-0.5 font-medium text-fg tabular">
                          {watched.age || '—'} yrs · {watched.sex === 'female' ? 'Female' : 'Male'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">Height / Weight</dt>
                        <dd className="mt-0.5 font-medium text-fg tabular">
                          {watched.height || '—'} {hu} · {watched.weight || '—'} {wu}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">Activity</dt>
                        <dd className="mt-0.5 font-medium text-fg">
                          {ACTIVITY_LEVELS.find((a) => a.id === watched.activity)?.label ?? '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">Objective</dt>
                        <dd className="mt-0.5 font-medium text-fg">{goalMeta.label}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">Adjustment</dt>
                        <dd className="mt-0.5 font-medium text-fg tabular">
                          {currentGoal === 'maintain' ? '0% (maintenance)' : `${currentGoal === 'lose' ? '−' : '+'}${currentAdjustment}%`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">Est. BMR / TDEE</dt>
                        <dd className="mt-0.5 font-medium text-fg tabular">
                          {preview ? `${formatNumber(preview.bmr)} / ${formatNumber(preview.tdee)}` : '—'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation controls */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <GlassButton
              variant="ghost"
              onClick={goBack}
              disabled={step === 0}
              className="justify-center sm:justify-start"
            >
              <ArrowLeft /> Back
            </GlassButton>

            {step < STEPS.length - 1 ? (
              <GlassButton key="btn-continue" type="button" variant="primary" size="lg" onClick={goNext}>
                Continue
                <ArrowRight />
              </GlassButton>
            ) : (
              <GlassButton key="btn-submit" type="submit" variant="primary" size="lg" loading={isSubmitting}>
                <Sparkles />
                Calculate my plan
              </GlassButton>
            )}
          </div>
        </form>
      </GlassCard>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-subtle">
        <Check className="size-3.5 text-success" aria-hidden />
        Estimates are for educational planning and are not medical prescriptions.
      </p>
    </PageContainer>
  )
}
