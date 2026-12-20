import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LineChart, Pencil, Plus, Scale, Target, Trash2, TrendingDown, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/context/AppContext'
import { fromDisplayWeight, toDisplayWeight, weightUnit } from '@/lib/units'
import { createProgressEntrySchema, todayISO, toOptionalNumber, type ProgressEntryFormValues } from '@/lib/validation'
import { formatDate } from '@/lib/utils'
import type { ProgressEntry } from '@/types'
import { PageContainer, PageHeader } from '@/components/layout/PageHeader'
import { GlassCard } from '@/components/ui/GlassCard'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassInput } from '@/components/ui/GlassInput'
import { GlassModal } from '@/components/ui/GlassModal'
import { GlassProgress } from '@/components/ui/GlassProgress'
import { ProgressChart } from '@/components/charts/ProgressChart'

export default function Progress() {
  const { profile, progress, settings, addEntry, updateEntry, deleteEntry, restoreEntry, updateProfile } = useApp()
  const units = settings.units
  const wu = weightUnit(units)

  const [editing, setEditing] = useState<ProgressEntry | null>(null)
  const [goalDraft, setGoalDraft] = useState(() => (profile?.targetWeightKg ? String(toDisplayWeight(profile.targetWeightKg, units)) : ''))

  const schema = useMemo(() => createProgressEntrySchema(units), [units])

  const addForm = useForm<ProgressEntryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: todayISO(),
      weight: profile ? toDisplayWeight(profile.weightKg, units) : ('' as unknown as number),
      note: '',
    },
  })

  const editForm = useForm<ProgressEntryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { date: todayISO(), weight: '' as unknown as number, note: '' },
  })

  const handleAdd = (values: ProgressEntryFormValues) => {
    const kg = Math.round(fromDisplayWeight(values.weight, units) * 10) / 10
    addEntry({ date: values.date, weightKg: kg, note: values.note?.trim() || undefined })
    toast.success('Progress entry added', { description: `${values.weight} ${wu} on ${formatDate(values.date)}` })
    addForm.reset({ date: todayISO(), weight: values.weight, note: '' })
  }

  const openEdit = (entry: ProgressEntry) => {
    setEditing(entry)
    editForm.reset({
      date: entry.date,
      weight: toDisplayWeight(entry.weightKg, units),
      note: entry.note ?? '',
    })
  }

  const handleEdit = (values: ProgressEntryFormValues) => {
    if (!editing) return
    const kg = Math.round(fromDisplayWeight(values.weight, units) * 10) / 10
    updateEntry(editing.id, { date: values.date, weightKg: kg, note: values.note?.trim() || undefined })
    toast.success('Entry updated')
    setEditing(null)
  }

  const handleDelete = (entry: ProgressEntry) => {
    const removed = deleteEntry(entry.id)
    if (!removed) return
    toast('Entry deleted', {
      description: `${toDisplayWeight(removed.weightKg, units)} ${wu} on ${formatDate(removed.date)}`,
      action: {
        label: 'Undo',
        onClick: () => restoreEntry(removed),
      },
    })
  }

  const handleSaveGoal = () => {
    const n = toOptionalNumber(goalDraft)
    if (!profile) {
      toast.error('Complete the calculator first to save a target weight.')
      return
    }
    if (n === undefined) {
      updateProfile({ targetWeightKg: undefined })
      toast.success('Goal weight cleared')
      return
    }
    const kg = Math.round(fromDisplayWeight(n, units) * 10) / 10
    if (kg < 35 || kg > 300) {
      toast.error('Enter a realistic target weight.')
      return
    }
    updateProfile({ targetWeightKg: kg })
    toast.success('Goal weight saved', { description: `${toDisplayWeight(kg, units)} ${wu}` })
  }

  const first = progress[0]
  const latest = progress[progress.length - 1]
  const changeKg = first && latest ? Math.round((latest.weightKg - first.weightKg) * 10) / 10 : 0
  const displayChange = toDisplayWeight(Math.abs(changeKg), units)

  const goalProgress = useMemo(() => {
    if (!profile?.targetWeightKg || !first || !latest) return null
    const total = profile.targetWeightKg - first.weightKg
    if (Math.abs(total) < 0.1) return 100
    const done = latest.weightKg - first.weightKg
    return Math.max(0, Math.min(100, Math.round((done / total) * 100)))
  }, [profile?.targetWeightKg, first, latest])

  const reverseList = [...progress].reverse()

  return (
    <PageContainer className="space-y-10 pb-16">
      <PageHeader
        eyebrow="Progress tracker"
        title="Record weight & track your trend"
        description="Log check-ins over time to see the bigger picture beyond day-to-day fluctuations. Everything is stored locally."
      />

      {/* Summary stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-accent-2/15 text-accent-2" aria-hidden>
            <Scale className="size-5" />
          </span>
          <div>
            <p className="text-xs text-muted">Latest weight</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-fg tabular">
              {latest ? `${toDisplayWeight(latest.weightKg, units)} ${wu}` : '—'}
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-protein/15 text-protein" aria-hidden>
            {changeKg <= 0 ? <TrendingDown className="size-5" /> : <TrendingUp className="size-5" />}
          </span>
          <div>
            <p className="text-xs text-muted">Total change</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-fg tabular">
              {progress.length >= 2 ? `${changeKg > 0 ? '+' : changeKg < 0 ? '−' : ''}${displayChange} ${wu}` : '—'}
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-success/15 text-success" aria-hidden>
            <Target className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Goal weight</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-fg tabular">
              {profile?.targetWeightKg ? `${toDisplayWeight(profile.targetWeightKg, units)} ${wu}` : 'Not set'}
            </p>
            {goalProgress !== null && <GlassProgress value={goalProgress} color="var(--color-success)" size="sm" className="mt-2" label={`Goal progress ${goalProgress}%`} />}
          </div>
        </GlassCard>
      </div>

      {/* Add entry + Chart */}
      <div className="grid gap-4 lg:grid-cols-12">
        <GlassCard padding="lg" className="lg:col-span-4">
          <h2 className="text-lg font-semibold tracking-tight text-fg">Add check-in</h2>
          <p className="mt-1 text-xs text-muted">Log your morning weight for the most consistent comparisons.</p>

          <form onSubmit={addForm.handleSubmit(handleAdd)} className="mt-5 space-y-4" noValidate>
            <GlassInput label="Date" type="date" max={todayISO()} error={addForm.formState.errors.date?.message} {...addForm.register('date')} />
            <GlassInput
              label="Weight"
              type="number"
              inputMode="decimal"
              step="0.1"
              placeholder={units === 'metric' ? '75.5' : '166.5'}
              suffix={wu}
              error={addForm.formState.errors.weight?.message}
              {...addForm.register('weight', { setValueAs: toOptionalNumber })}
            />
            <GlassInput
              label="Note"
              optional
              type="text"
              placeholder="e.g. Post-workout morning weigh-in"
              error={addForm.formState.errors.note?.message}
              {...addForm.register('note')}
            />
            <GlassButton type="submit" variant="primary" className="w-full">
              <Plus /> Add entry
            </GlassButton>
          </form>

          {profile && (
            <div className="mt-6 border-t border-white/[0.07] pt-5">
              <div className="flex items-end gap-2">
                <GlassInput
                  label="Target weight"
                  optional
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  suffix={wu}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  containerClassName="flex-1"
                />
                <GlassButton variant="secondary" size="md" onClick={handleSaveGoal} className="h-12">
                  Save
                </GlassButton>
              </div>
            </div>
          )}
        </GlassCard>

        <GlassCard padding="lg" className="flex flex-col lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-fg">Weight history</h2>
              <p className="mt-1 text-xs text-muted">
                {progress.length === 0 ? 'Your trend chart appears after your first entry.' : `${progress.length} recorded ${progress.length === 1 ? 'entry' : 'entries'}`}
              </p>
            </div>
          </div>

          {progress.length === 0 ? (
            <div className="grid flex-1 place-items-center rounded-2xl border border-dashed border-white/10 bg-white/[0.015] py-16 text-center">
              <div className="max-w-xs px-4">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-muted">
                  <LineChart className="size-6" aria-hidden />
                </span>
                <p className="mt-4 text-sm font-medium text-fg">No weight entries yet</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Add your first weigh-in on the left to start tracking progress toward your goal.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex-1">
              <ProgressChart entries={progress} units={units} targetWeightKg={profile?.targetWeightKg} />
            </div>
          )}
        </GlassCard>
      </div>

      {/* Entries table */}
      {reverseList.length > 0 && (
        <GlassCard padding="none" className="overflow-hidden">
          <div className="border-b border-white/[0.07] px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-fg">Recorded entries</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-white/[0.06] text-xs text-subtle">
                <tr>
                  <th className="px-5 py-3 text-start font-medium sm:px-6">Date</th>
                  <th className="px-5 py-3 text-start font-medium">Weight</th>
                  <th className="hidden px-5 py-3 text-start font-medium sm:table-cell">Note</th>
                  <th className="px-5 py-3 text-end font-medium sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {reverseList.map((entry) => (
                  <tr key={entry.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="whitespace-nowrap px-5 py-3.5 text-fg/90 sm:px-6">{formatDate(entry.date)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono font-medium text-fg tabular">
                      {toDisplayWeight(entry.weightKg, units)} {wu}
                    </td>
                    <td className="hidden max-w-xs truncate px-5 py-3.5 text-muted sm:table-cell">{entry.note || '—'}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-end sm:px-6">
                      <div className="inline-flex items-center gap-1">
                        <GlassButton
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit entry from ${formatDate(entry.date)}`}
                          onClick={() => openEdit(entry)}
                        >
                          <Pencil />
                        </GlassButton>
                        <GlassButton
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete entry from ${formatDate(entry.date)}`}
                          className="hover:text-danger"
                          onClick={() => handleDelete(entry)}
                        >
                          <Trash2 />
                        </GlassButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Edit modal */}
      <GlassModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Edit progress entry"
        description="Update the date, weight, or note for this check-in."
      >
        <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4" noValidate>
          <GlassInput label="Date" type="date" max={todayISO()} error={editForm.formState.errors.date?.message} {...editForm.register('date')} />
          <GlassInput
            label="Weight"
            type="number"
            inputMode="decimal"
            step="0.1"
            suffix={wu}
            error={editForm.formState.errors.weight?.message}
            {...editForm.register('weight', { setValueAs: toOptionalNumber })}
          />
          <GlassInput label="Note" optional type="text" error={editForm.formState.errors.note?.message} {...editForm.register('note')} />
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Save changes
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </PageContainer>
  )
}
