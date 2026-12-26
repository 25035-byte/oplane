import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { BookOpen, Building2, Pencil, Plus, Trash2, UserRound, Users } from 'lucide-react'
import { ROOM_TYPES, SESSION_TYPES } from '../data/constants.js'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { Badge, Button, Card, CardHeader, PageHeader } from '../components/ui/Primitives.jsx'
import { Modal } from '../components/ui/Modal.jsx'
import { cn } from '../utils/format.js'

const TABS = [
  { id: 'rooms', label: 'Salles', icon: Building2 },
  { id: 'teachers', label: 'Enseignants', icon: UserRound },
  { id: 'groups', label: 'Groupes', icon: Users },
  { id: 'courses', label: 'Cours', icon: BookOpen },
]

const STORE_ACTIONS = {
  rooms: { add: 'addRoom', update: 'updateRoom', remove: 'removeRoom' },
  teachers: { add: 'addTeacher', update: 'updateTeacher', remove: 'removeTeacher' },
  groups: { add: 'addGroup', update: 'updateGroup', remove: 'removeGroup' },
  courses: { add: 'addCourse', update: 'updateCourse', remove: 'removeCourse' },
}

const DEFAULTS = {
  rooms: { name: '', type: 'Salle', capacity: 40, building: '', equipment: '' },
  teachers: { name: '', department: '', maxHours: 12 },
  groups: { name: '', level: 'L1', size: 35, program: '' },
  courses: { code: '', name: '', type: 'CM', duration: 2, sessionsPerWeek: 1, priority: 2, teacherId: '', groupIds: [] },
}

function ResourceForm({ tab, data, editing, onClose, onSave }) {
  const { register, handleSubmit } = useForm({
    defaultValues: editing
      ? { ...editing, equipment: Array.isArray(editing.equipment) ? editing.equipment.join(', ') : editing.equipment, groupIds: editing.groupIds ?? [] }
      : { ...DEFAULTS[tab], teacherId: data.teachers[0]?.id, groupIds: [data.groups[0]?.id].filter(Boolean) },
  })
  const selectedGroups = register('groupIds')

  const submit = (values) => {
    if (tab === 'rooms') {
      onSave({ ...values, capacity: Number(values.capacity), equipment: values.equipment.split(',').map((e) => e.trim()).filter(Boolean) })
    } else if (tab === 'teachers') {
      onSave({ ...values, maxHours: Number(values.maxHours), color: editing?.color ?? '#2563eb' })
    } else if (tab === 'groups') {
      onSave({ ...values, size: Number(values.size) })
    } else {
      onSave({ ...values, duration: Number(values.duration), sessionsPerWeek: Number(values.sessionsPerWeek), priority: Number(values.priority) })
    }
    onClose()
  }

  return (
    <form id="resource-form" onSubmit={handleSubmit(submit)} className="space-y-4">
      {tab === 'rooms' && (
        <>
          <div><label className="label">Nom de la salle</label><input className="input" placeholder="Ex. Salle 104" {...register('name', { required: true })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Type</label><select className="input" {...register('type')}>{ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label className="label">Capacité</label><input type="number" className="input" {...register('capacity')} /></div>
            <div><label className="label">Bâtiment</label><input className="input" placeholder="Bâtiment A" {...register('building')} /></div>
          </div>
          <div><label className="label">Équipements (séparés par des virgules)</label><input className="input" {...register('equipment')} /></div>
        </>
      )}
      {tab === 'teachers' && (
        <>
          <div><label className="label">Nom complet</label><input className="input" placeholder="Pr. …" {...register('name', { required: true })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Département</label><input className="input" {...register('department')} /></div>
            <div><label className="label">Quota horaire hebdo</label><input type="number" className="input" {...register('maxHours')} /></div>
          </div>
        </>
      )}
      {tab === 'groups' && (
        <>
          <div><label className="label">Nom du groupe</label><input className="input" placeholder="Ex. L2 Informatique" {...register('name', { required: true })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Niveau</label><select className="input" {...register('level')}>{['L1', 'L2', 'L3', 'M1', 'M2'].map((l) => <option key={l}>{l}</option>)}</select></div>
            <div><label className="label">Effectif</label><input type="number" className="input" {...register('size')} /></div>
            <div><label className="label">Filière</label><input className="input" {...register('program')} /></div>
          </div>
        </>
      )}
      {tab === 'courses' && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Code</label><input className="input" placeholder="INF101" {...register('code', { required: true })} /></div>
            <div className="col-span-2"><label className="label">Intitulé</label><input className="input" placeholder="Algorithmique" {...register('name', { required: true })} /></div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div><label className="label">Type</label><select className="input" {...register('type')}>{Object.keys(SESSION_TYPES).map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label className="label">Durée (h)</label><select className="input" {...register('duration')}><option value={1}>1</option><option value={2}>2</option></select></div>
            <div><label className="label">Séances / sem.</label><input type="number" min={1} max={5} className="input" {...register('sessionsPerWeek')} /></div>
            <div><label className="label">Priorité</label><select className="input" {...register('priority')}><option value={1}>1 (haute)</option><option value={2}>2</option><option value={3}>3</option></select></div>
          </div>
          <div><label className="label">Enseignant</label><select className="input" {...register('teacherId')}>{data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
          <div>
            <label className="label">Groupes concernés</label>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 p-2.5">
              {data.groups.map((g) => (
                <label key={g.id} className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" value={g.id} {...selectedGroups} className="h-3.5 w-3.5 rounded border-slate-300 text-brand-500" />
                  {g.name}
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </form>
  )
}

export function ResourcesPage() {
  const data = useOptiPlanStore((s) => s.data)
  const store = useOptiPlanStore()
  const [tab, setTab] = useState('rooms')
  const [modal, setModal] = useState({ open: false, editing: null })

  const actions = STORE_ACTIONS[tab]
  const items = data[tab]

  const handleSave = (payload) => {
    if (modal.editing) store[actions.update](modal.editing.id, payload)
    else store[actions.add](payload)
  }

  const handleDelete = (item) => {
    if (window.confirm(`Supprimer « ${item.name} » ? Les éléments dépendants seront également retirés.`)) {
      store[actions.remove](item.id)
    }
  }

  return (
    <>
      <PageHeader
        title="Ressources académiques"
        subtitle="Gérez les salles, enseignants, groupes et cours utilisés par le moteur d'optimisation"
        actions={<Button variant="primary" onClick={() => setModal({ open: true, editing: null })}><Plus size={15} /> Ajouter</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-1.5 border-b border-slate-200">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => { setTab(id); setModal({ open: false, editing: null }) }}
            className={cn(
              '-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition',
              tab === id ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-800',
            )}
          >
            <Icon size={15} /> {label}
            <span className={cn('rounded-md px-1.5 py-0.5 text-[10px]', tab === id ? 'bg-blue-50 text-brand-600' : 'bg-slate-100 text-slate-500')}>{data[id].length}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader title={`Liste des ${TABS.find((t) => t.id === tab).label.toLowerCase()}`} subtitle={`${items.length} élément(s) enregistré(s)`} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
              {tab === 'rooms' && <tr><th className="px-5 py-2.5">Salle</th><th className="px-5 py-2.5">Type</th><th className="px-5 py-2.5">Capacité</th><th className="px-5 py-2.5">Bâtiment</th><th className="px-5 py-2.5">Équipements</th><th className="px-5 py-2.5 text-right">Actions</th></tr>}
              {tab === 'teachers' && <tr><th className="px-5 py-2.5">Enseignant</th><th className="px-5 py-2.5">Département</th><th className="px-5 py-2.5">Quota hebdo</th><th className="px-5 py-2.5">Heures planifiées</th><th className="px-5 py-2.5 text-right">Actions</th></tr>}
              {tab === 'groups' && <tr><th className="px-5 py-2.5">Groupe</th><th className="px-5 py-2.5">Niveau</th><th className="px-5 py-2.5">Effectif</th><th className="px-5 py-2.5">Filière</th><th className="px-5 py-2.5 text-right">Actions</th></tr>}
              {tab === 'courses' && <tr><th className="px-5 py-2.5">Code</th><th className="px-5 py-2.5">Cours</th><th className="px-5 py-2.5">Type</th><th className="px-5 py-2.5">Enseignant</th><th className="px-5 py-2.5">Groupes</th><th className="px-5 py-2.5">Volume</th><th className="px-5 py-2.5 text-right">Actions</th></tr>}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tab === 'rooms' && items.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-slate-800">{r.name}</td>
                  <td className="px-5 py-3"><Badge variant={r.type === 'Amphi' ? 'info' : r.type === 'Labo' ? 'purple' : 'neutral'}>{r.type}</Badge></td>
                  <td className="px-5 py-3 text-slate-600">{r.capacity} places</td>
                  <td className="px-5 py-3 text-slate-500">{r.building}</td>
                  <td className="px-5 py-3 text-slate-500">{r.equipment?.join(', ')}</td>
                  <td className="px-5 py-3 text-right"><RowActions onEdit={() => setModal({ open: true, editing: r })} onDelete={() => handleDelete(r)} /></td>
                </tr>
              ))}
              {tab === 'teachers' && items.map((t) => {
                const hours = data.sessions.filter((s) => s.teacherId === t.id).reduce((sum, s) => sum + s.duration, 0)
                return (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-medium text-slate-800">{t.name}</td>
                    <td className="px-5 py-3 text-slate-600">{t.department}</td>
                    <td className="px-5 py-3 text-slate-600">{t.maxHours} h</td>
                    <td className="px-5 py-3"><span className={hours > t.maxHours ? 'font-semibold text-rose-600' : 'text-slate-600'}>{hours} h</span></td>
                    <td className="px-5 py-3 text-right"><RowActions onEdit={() => setModal({ open: true, editing: t })} onDelete={() => handleDelete(t)} /></td>
                  </tr>
                )
              })}
              {tab === 'groups' && items.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-slate-800">{g.name}</td>
                  <td className="px-5 py-3"><Badge variant="info">{g.level}</Badge></td>
                  <td className="px-5 py-3 text-slate-600">{g.size} étudiants</td>
                  <td className="px-5 py-3 text-slate-500">{g.program}</td>
                  <td className="px-5 py-3 text-right"><RowActions onEdit={() => setModal({ open: true, editing: g })} onDelete={() => handleDelete(g)} /></td>
                </tr>
              ))}
              {tab === 'courses' && items.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-navy-800">{c.code}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{c.name}</td>
                  <td className="px-5 py-3"><Badge variant={c.type === 'CM' ? 'info' : c.type === 'TP' ? 'purple' : 'success'}>{c.type}</Badge></td>
                  <td className="px-5 py-3 text-slate-600">{data.teachers.find((t) => t.id === c.teacherId)?.name}</td>
                  <td className="px-5 py-3 text-slate-500">{c.groupIds.map((id) => data.groups.find((g) => g.id === id)?.name).join(', ')}</td>
                  <td className="px-5 py-3 text-slate-600">{c.sessionsPerWeek} × {c.duration}h</td>
                  <td className="px-5 py-3 text-right"><RowActions onEdit={() => setModal({ open: true, editing: c })} onDelete={() => handleDelete(c)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Modifier' : `Ajouter un élément — ${TABS.find((t) => t.id === tab).label}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal({ open: false, editing: null })}>Annuler</Button>
            <Button type="submit" form="resource-form" variant="primary">Enregistrer</Button>
          </>
        }
      >
        <ResourceForm tab={tab} data={data} editing={modal.editing} onClose={() => setModal({ open: false, editing: null })} onSave={handleSave} />
      </Modal>
    </>
  )
}

function RowActions({ onEdit, onDelete }) {
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" onClick={onEdit} className="rounded-md p-1.5 text-slate-400 hover:bg-blue-50 hover:text-brand-600" title="Modifier"><Pencil size={14} /></button>
      <button type="button" onClick={onDelete} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Supprimer"><Trash2 size={14} /></button>
    </span>
  )
}
