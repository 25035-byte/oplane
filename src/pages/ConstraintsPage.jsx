import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { CalendarClock, Pencil, Plus, ShieldAlert, Trash2 } from 'lucide-react'
import { CONSTRAINT_TYPES, DAYS, SLOTS } from '../data/constants.js'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { Badge, Button, Card, CardHeader, PageHeader, StatCard } from '../components/ui/Primitives.jsx'
import { Modal } from '../components/ui/Modal.jsx'
import { cn, entityLabel } from '../utils/format.js'

const ENTITY_OPTIONS = {
  teacher: 'teachers',
  room: 'rooms',
  group: 'groups',
  course: 'courses',
}

function ConstraintForm({ data, editing, onClose, onSave }) {
  const { register, handleSubmit, watch } = useForm({
    defaultValues: editing ?? { type: 'unavailability', entityType: 'teacher', entityId: data.teachers[0]?.id, day: 0, slot: 0, weight: 10, label: '' },
  })
  const entityType = watch('entityType')

  const submit = (values) => {
    onSave({ ...values, day: Number(values.day), slot: Number(values.slot), weight: Number(values.weight) })
    onClose()
  }

  return (
    <form id="constraint-form" onSubmit={handleSubmit(submit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Type de contrainte</label><select className="input" {...register('type')}>{Object.entries(CONSTRAINT_TYPES).map(([key, meta]) => <option key={key} value={key}>{meta.label}</option>)}</select></div>
        <div><label className="label">Ressource</label><select className="input" {...register('entityType')}>{Object.keys(ENTITY_OPTIONS).map((key) => <option key={key} value={key}>{key === 'teacher' ? 'Enseignant' : key === 'room' ? 'Salle' : key === 'group' ? 'Groupe' : 'Cours'}</option>)}</select></div>
      </div>
      <div>
        <label className="label">Cible</label>
        <select className="input" {...register('entityId')}>
          {data[ENTITY_OPTIONS[entityType]].map((item) => <option key={item.id} value={item.id}>{item.name || `${item.code} — ${item.name}`}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Jour</label><select className="input" {...register('day')}>{DAYS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></div>
        <div><label className="label">Créneau</label><select className="input" {...register('slot')}>{SLOTS.filter((s) => !s.break).map((s) => <option key={s.id} value={s.id}>{s.start}</option>)}</select></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Poids</label><input type="number" className="input" {...register('weight')} /></div>
        <div><label className="label">Libellé</label><input className="input" placeholder="Motif…" {...register('label')} /></div>
      </div>
    </form>
  )
}

export function ConstraintsPage() {
  const data = useOptiPlanStore((s) => s.data)
  const addConstraint = useOptiPlanStore((s) => s.addConstraint)
  const updateConstraint = useOptiPlanStore((s) => s.updateConstraint)
  const removeConstraint = useOptiPlanStore((s) => s.removeConstraint)

  const [typeFilter, setTypeFilter] = useState('')
  const [modal, setModal] = useState({ open: false, editing: null })

  const counts = useMemo(() => ({
    unavailability: data.constraints.filter((c) => c.type === 'unavailability').length,
    fixed: data.constraints.filter((c) => c.type === 'fixed').length,
    preference: data.constraints.filter((c) => c.type === 'preference').length,
  }), [data.constraints])
  const filtered = data.constraints.filter((c) => !typeFilter || c.type === typeFilter)

  return (
    <>
      <PageHeader
        title="Contraintes & disponibilités"
        subtitle="Règles dures et préférences souples soumises au moteur de résolution"
        actions={<Button variant="primary" onClick={() => setModal({ open: true, editing: null })}><Plus size={15} /> Nouvelle contrainte</Button>}
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Indisponibilités" value={counts.unavailability} sublabel="Contraintes dures · respect strict" icon={ShieldAlert} tone="rose" />
        <StatCard label="Créneaux fixes" value={counts.fixed} sublabel="Séances verrouillées / imposées" icon={CalendarClock} tone="amber" />
        <StatCard label="Préférences" value={counts.preference} sublabel="Pénalité souple dans l'objectif" icon={Plus} tone="emerald" />
      </div>

      <Card>
        <CardHeader
          title="Registre des contraintes"
          subtitle={`${filtered.length} règle(s) active(s)`}
          action={
            <select className="input w-auto py-1.5 text-xs" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">Tous les types</option>
              {Object.entries(CONSTRAINT_TYPES).map(([key, meta]) => <option key={key} value={key}>{meta.label}</option>)}
            </select>
          }
        />
        <div className="divide-y divide-slate-100">
          {filtered.map((c) => {
            const variant = c.type === 'unavailability' ? 'danger' : c.type === 'fixed' ? 'warning' : 'success'
            const entityName = entityLabel(data, c.entityType, c.entityId)
            return (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/60">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                    c.type === 'unavailability' ? 'bg-rose-50 text-rose-600' : c.type === 'fixed' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600')}>
                    {c.type === 'unavailability' ? <ShieldAlert size={15} /> : <CalendarClock size={15} />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800">{entityName}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {DAYS[c.day]?.label} · {SLOTS[c.slot]?.start} · {c.label || 'Sans motif'} · poids {c.weight}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={variant}>{CONSTRAINT_TYPES[c.type].label}</Badge>
                  <button type="button" onClick={() => setModal({ open: true, editing: c })} className="rounded-md p-1.5 text-slate-400 hover:bg-blue-50 hover:text-brand-600" title="Modifier"><Pencil size={14} /></button>
                  <button type="button" onClick={() => removeConstraint(c.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Supprimer"><Trash2 size={14} /></button>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && <p className="px-5 py-10 text-center text-xs text-slate-400">Aucune contrainte pour ce filtre.</p>}
        </div>
      </Card>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Modifier la contrainte' : 'Nouvelle contrainte'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal({ open: false, editing: null })}>Annuler</Button>
            <Button type="submit" form="constraint-form" variant="primary">Enregistrer</Button>
          </>
        }
      >
        <ConstraintForm
          data={data}
          editing={modal.editing}
          onClose={() => setModal({ open: false, editing: null })}
          onSave={(payload) => (modal.editing ? updateConstraint(modal.editing.id, payload) : addConstraint(payload))}
        />
      </Modal>
    </>
  )
}
