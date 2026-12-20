import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Download, Globe, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import { ACTIVITY_LEVELS, GOALS, GOAL_MAP } from '@/lib/constants'
import { LOCALES } from '@/i18n'
import { buildExport, downloadJSON } from '@/lib/storage'
import { fromDisplayHeight, fromDisplayWeight, heightUnit, toDisplayHeight, toDisplayWeight, weightUnit } from '@/lib/units'
import { todayISO, toOptionalNumber } from '@/lib/validation'
import type { ActivityLevel, Goal } from '@/types'
import { PageContainer, PageHeader } from '@/components/layout/PageHeader'
import { GlassCard } from '@/components/ui/GlassCard'
import { buttonVariants, GlassButton } from '@/components/ui/GlassButton'
import { GlassInput } from '@/components/ui/GlassInput'
import { GlassSelect } from '@/components/ui/GlassSelect'
import { GlassModal } from '@/components/ui/GlassModal'
import { Segmented } from '@/components/ui/controls'

export default function Profile() {
  const { profile, results, progress, settings, updateProfile, updateSettings, resetAll } = useApp()
  const units = settings.units
  const wu = weightUnit(units)
  const hu = heightUnit(units)

  const [resetOpen, setResetOpen] = useState(false)
  const [weightInput, setWeightInput] = useState(() => (profile ? String(toDisplayWeight(profile.weightKg, units)) : ''))
  const [heightInput, setHeightInput] = useState(() => (profile ? String(toDisplayHeight(profile.heightCm, units)) : ''))
  const [ageInput, setAgeInput] = useState(() => (profile ? String(profile.age) : ''))
  const [activityInput, setActivityInput] = useState<ActivityLevel>(profile?.activity ?? 'moderate')
  const [goalInput, setGoalInput] = useState<Goal>(profile?.goal ?? 'maintain')

  const handleUnitChange = (next: 'metric' | 'imperial') => {
    if (next === units) return
    if (profile) {
      setWeightInput(String(toDisplayWeight(profile.weightKg, next)))
      setHeightInput(String(toDisplayHeight(profile.heightCm, next)))
    }
    updateSettings({ units: next })
    toast.success(`Units switched to ${next}`)
  }

  const handleSaveMeasurements = (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    const w = toOptionalNumber(weightInput)
    const h = toOptionalNumber(heightInput)
    const a = toOptionalNumber(ageInput)
    if (w === undefined || h === undefined || a === undefined) {
      toast.error('Enter valid age, height, and weight values.')
      return
    }
    const weightKg = Math.round(fromDisplayWeight(w, units) * 10) / 10
    const heightCm = Math.round(fromDisplayHeight(h, units) * 10) / 10
    if (a < 15 || a > 100 || weightKg < 35 || weightKg > 300 || heightCm < 120 || heightCm > 230) {
      toast.error('One or more measurements are out of the supported range.')
      return
    }
    const adjustmentPercent =
      goalInput === 'maintain'
        ? 0
        : goalInput === profile.goal
          ? profile.adjustmentPercent
          : GOAL_MAP[goalInput].range.default

    updateProfile({
      age: Math.round(a),
      weightKg,
      heightCm,
      activity: activityInput,
      goal: goalInput,
      adjustmentPercent,
    })
    toast.success('Profile updated', { description: 'Your dashboard calories and macros have been recalculated.' })
  }

  const handleExport = () => {
    const payload = buildExport({ profile, results, progress, settings })
    downloadJSON(payload, `nutriflow-export-${todayISO()}.json`)
    toast.success('Data exported as JSON')
  }

  const handleReset = () => {
    resetAll()
    setResetOpen(false)
    toast.success('All local data cleared')
  }

  return (
    <PageContainer className="max-w-4xl space-y-8 pb-16">
      <PageHeader
        eyebrow="Profile & settings"
        title="Preferences & local data"
        description="Manage your measurements, units, exports, and privacy controls. No account is required."
      />

      {/* Preferences */}
      <GlassCard padding="lg" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-fg">Measurement units</h2>
            <p className="mt-1 text-sm text-muted">Choose metric (cm, kg) or imperial (in, lb) across NutriFlow.</p>
          </div>
          <Segmented
            label="Measurement units"
            value={units}
            onChange={handleUnitChange}
            options={[
              { value: 'metric', label: 'Metric' },
              { value: 'imperial', label: 'Imperial' },
            ]}
          />
        </div>

        <div className="border-t border-white/[0.06] pt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Globe className="mt-0.5 size-4 text-muted" aria-hidden />
            <div>
              <h2 className="text-base font-semibold text-fg">Language</h2>
              <p className="mt-1 text-sm text-muted">Architecture is RTL-ready for upcoming Arabic and French translations.</p>
            </div>
          </div>
          <div className="w-full sm:w-52">
            <GlassSelect
              label="Language"
              className="h-10 text-sm"
              value={settings.locale}
              onChange={(e) => updateSettings({ locale: e.target.value as 'en' | 'fr' | 'ar' })}
              options={LOCALES.map((l) => ({ value: l.id, label: l.label, disabled: !l.available }))}
            />
          </div>
        </div>
      </GlassCard>

      {/* Saved measurements */}
      {profile ? (
        <GlassCard padding="lg">
          <h2 className="text-lg font-semibold tracking-tight text-fg">Body measurements &amp; goal</h2>
          <p className="mt-1 text-sm text-muted">Saving automatically recalculates your nutrition dashboard.</p>

          <form onSubmit={handleSaveMeasurements} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-3">
              <GlassInput
                label="Age"
                type="number"
                inputMode="numeric"
                suffix="yrs"
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
              />
              <GlassInput
                label="Height"
                type="number"
                inputMode="decimal"
                step="0.1"
                suffix={hu}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
              />
              <GlassInput
                label="Current weight"
                type="number"
                inputMode="decimal"
                step="0.1"
                suffix={wu}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <GlassSelect
                label="Activity level"
                value={activityInput}
                onChange={(e) => setActivityInput(e.target.value as ActivityLevel)}
                options={ACTIVITY_LEVELS.map((a) => ({ value: a.id, label: `${a.label} (×${a.multiplier})` }))}
              />
              <GlassSelect
                label="Fitness objective"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value as Goal)}
                options={GOALS.map((g) => ({ value: g.id, label: g.label }))}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
              <Link to="/calculator" className="text-sm text-muted hover:text-fg">
                Need the full guided wizard?
              </Link>
              <GlassButton type="submit" variant="primary">
                Save &amp; recalculate
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      ) : (
        <GlassCard padding="lg" className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-fg">No profile saved yet</h2>
            <p className="mt-1 text-sm text-muted">Complete the calculator to save your measurements and unlock quick edits here.</p>
          </div>
          <Link to="/calculator" className={buttonVariants({ variant: 'primary' })}>
            Go to calculator <ArrowRight />
          </Link>
        </GlassCard>
      )}

      {/* Export & Reset */}
      <GlassCard padding="lg" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-fg">Export nutrition data</h2>
            <p className="mt-1 text-sm text-muted">Download your profile, calculated targets, and weight history as a JSON file.</p>
          </div>
          <GlassButton variant="secondary" onClick={handleExport}>
            <Download /> Export JSON
          </GlassButton>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-fg">Reset all information</h2>
            <p className="mt-1 text-sm text-muted">Permanently removes your saved profile, nutrition targets, progress entries, and settings from this browser.</p>
          </div>
          <GlassButton variant="danger" onClick={() => setResetOpen(true)}>
            <Trash2 /> Reset data
          </GlassButton>
        </div>
      </GlassCard>

      <div className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-xs leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
        <p>
          <strong className="font-medium text-fg/85">Privacy notice.</strong> NutriFlow does not transmit your personal measurements, fitness goals, or weight history to any external server. Everything is stored locally on your device inside browser LocalStorage.
        </p>
      </div>

      <GlassModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all local data?"
        description="This will erase your saved profile, nutrition plan, weight tracker history, and preferences from this browser. This action cannot be undone."
        footer={
          <>
            <GlassButton variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton variant="danger" onClick={handleReset}>
              <RotateCcw /> Yes, reset everything
            </GlassButton>
          </>
        }
      />
    </PageContainer>
  )
}
