import { AlertTriangle, FlaskConical, Leaf, Milk, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { calculateProteinGap } from '@/lib/calculations'
import { PROTEIN_PER_SCOOP } from '@/lib/constants'
import { toOptionalNumber } from '@/lib/validation'
import { GlassCard } from '@/components/ui/GlassCard'
import { GlassInput } from '@/components/ui/GlassInput'
import { GlassProgress } from '@/components/ui/GlassProgress'
import { Badge } from '@/components/ui/controls'
import { SectionTitle } from '@/components/layout/PageHeader'

interface SupplementIntelligenceProps {
  proteinTarget: number
}

export function SupplementIntelligence({ proteinTarget }: SupplementIntelligenceProps) {
  const { profile, updateProfile } = useApp()
  const foodEstimate = profile?.foodProteinEstimate ?? 0
  const gap = calculateProteinGap(proteinTarget, foodEstimate)
  const isPlantPreferred = profile?.dietApproach === 'vegan' || profile?.dietApproach === 'vegetarian'

  const handleFoodChange = (raw: string) => {
    const val = toOptionalNumber(raw)
    if (val === undefined) {
      updateProfile({ foodProteinEstimate: undefined })
      return
    }
    if (val < 0 || val > 400) return
    updateProfile({ foodProteinEstimate: Math.round(val) })
  }

  return (
    <section aria-labelledby="supplements-heading" className="space-y-6">
      <SectionTitle
        id="supplements-heading"
        eyebrow="Supplement intelligence"
        title="Food first, optional supplements second"
        description="Estimate how much protein you already eat from regular meals to see whether a protein powder would help bridge a practical gap."
      />

      {/* Interactive Protein Gap Estimator */}
      <GlassCard padding="lg">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="space-y-4">
            <GlassInput
              label="Estimated daily protein from food"
              optional
              type="number"
              inputMode="numeric"
              min={0}
              max={400}
              placeholder="e.g. 110"
              suffix="g / day"
              value={profile?.foodProteinEstimate ?? ''}
              onChange={(e) => handleFoodChange(e.target.value)}
              hint="Think of your usual eggs, meat, fish, dairy, legumes, and tofu."
            />
            <p className="text-xs leading-relaxed text-muted">
              Whole foods cover most of your micronutrient needs. Protein powder is strictly optional—it is simply a convenient food-derived way to close a shortfall.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-ink-950/45 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-fg">Daily protein gap</span>
              <Badge tone={gap.remaining === 0 ? 'success' : 'accent'}>
                {gap.remaining === 0 ? 'Target covered by food' : `${gap.coveragePercent}% from food`}
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 text-center sm:text-start">
              <div>
                <p className="text-xs text-subtle">Daily target</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-fg tabular">{gap.target}g</p>
              </div>
              <div>
                <p className="text-xs text-subtle">From food</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-accent-2 tabular">{gap.fromFood}g</p>
              </div>
              <div>
                <p className="text-xs text-subtle">Remaining</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-protein tabular">{gap.remaining}g</p>
              </div>
            </div>

            <GlassProgress
              value={gap.coveragePercent}
              color={gap.remaining === 0 ? 'var(--color-success)' : 'var(--color-protein)'}
              label={`Protein covered by food: ${gap.coveragePercent}%`}
              className="mt-5"
            />

            <p className="mt-4 text-xs leading-relaxed text-muted">
              {gap.remaining === 0 ? (
                <>Your estimated food intake already meets or exceeds your daily target. You likely don&rsquo;t need a protein supplement.</>
              ) : (
                <>
                  About <strong className="font-medium text-fg">{gap.remaining} g</strong> remains—roughly{' '}
                  <strong className="font-medium text-fg">
                    {gap.scoops} {gap.scoops === 1 ? 'scoop' : 'scoops'}
                  </strong>{' '}
                  (assuming ~{PROTEIN_PER_SCOOP} g per scoop). You can also fill this gap with whole foods like Greek yogurt, chicken, eggs, lentils, or tofu.
                </>
              )}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Evidence-based supplement cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard interactive className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-protein/15 text-protein" aria-hidden>
              <Milk className="size-5" />
            </span>
            {!isPlantPreferred && gap.remaining > 0 && <Badge tone="accent">Optional option</Badge>}
          </div>
          <h3 className="mt-5 text-base font-semibold text-fg">Whey Protein</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
            Fast-digesting dairy protein with a complete amino acid profile. Commonly used when convenience makes it easier to reach a daily protein target.
          </p>
          <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs text-subtle">
            Avoid if dairy-intolerant or allergic; whey isolate is typically lower in lactose.
          </p>
        </GlassCard>

        <GlassCard interactive className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-success/15 text-success" aria-hidden>
              <Leaf className="size-5" />
            </span>
            {isPlantPreferred && gap.remaining > 0 && <Badge tone="success">Matches diet</Badge>}
          </div>
          <h3 className="mt-5 text-base font-semibold text-fg">Plant-Based Protein</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
            Pea, rice, soy, or blended formulas offer a dairy-free alternative. Blends generally provide a more balanced amino acid profile than single-source powders.
          </p>
          <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs text-subtle">
            Useful for vegetarian, vegan, or lactose-sensitive diets.
          </p>
        </GlassCard>

        <GlassCard interactive className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-accent-2/15 text-accent-2" aria-hidden>
              <FlaskConical className="size-5" />
            </span>
            <Badge>Evidence-based</Badge>
          </div>
          <h3 className="mt-5 text-base font-semibold text-fg">Creatine Monohydrate</h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
            One of the most studied sports supplements. Commonly associated with modest improvements in high-intensity strength, power output, and lean mass alongside resistance training.
          </p>
          <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs text-subtle">
            Typical research maintenance amount is 3–5 g daily; no loading phase is required. Stay well hydrated.
          </p>
        </GlassCard>
      </div>

      {/* Educational disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning" aria-hidden>
          <AlertTriangle className="size-4" />
        </span>
        <div className="space-y-1 text-xs leading-relaxed text-muted">
          <p className="font-medium text-fg/85">Educational information — not a prescription</p>
          <p>
            Supplements are optional and never automatically required. If you have kidney disease, other medical conditions, are pregnant or breastfeeding, or take regular medication, consult a qualified healthcare professional or registered dietitian before starting any supplement.
          </p>
        </div>
        <Sparkles className="hidden size-4 shrink-0 text-subtle sm:block" aria-hidden />
      </div>
    </section>
  )
}
