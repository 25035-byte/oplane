import { useMemo, useState } from 'react'
import { AlertTriangle, Download, FilterX, Plus, ShieldCheck } from 'lucide-react'
import { DAYS, SESSION_TYPES, SLOTS, STATUS_META } from '../data/constants.js'
import { computeMetrics, getAvailability } from '../domain/metrics.js'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { AvailabilityLegend, WeeklyGrid } from '../components/schedule/WeeklyGrid.jsx'
import { SessionModal } from '../components/schedule/SessionModal.jsx'
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader } from '../components/ui/Primitives.jsx'

export function PlanningPage() {
  const data = useOptiPlanStore((s) => s.data)
  const addSession = useOptiPlanStore((s) => s.addSession)
  const updateSession = useOptiPlanStore((s) => s.updateSession)
  const removeSession = useOptiPlanStore((s) => s.removeSession)
  const toggleSessionLock = useOptiPlanStore((s) => s.toggleSessionLock)

  const [filter, setFilter] = useState({ teacherId: '', roomId: '', groupId: '', type: '' })
  const [entity, setEntity] = useState({ type: 'teacher', id: 't1' })
  const [modal, setModal] = useState({ open: false, session: null, slot: null })

  const metrics = useMemo(() => computeMetrics(data.sessions, data), [data])
  const conflictIds = useMemo(() => new Set(metrics.conflicts.flatMap((c) => c.sessionIds)), [metrics.conflicts])
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c])), [data.courses])

  const filteredSessions = useMemo(() => data.sessions.filter((s) => {
    const course = courseMap.get(s.courseId)
    return (!filter.teacherId || s.teacherId === filter.teacherId) &&
      (!filter.roomId || s.roomId === filter.roomId) &&
      (!filter.groupId || s.groupIds.includes(filter.groupId)) &&
      (!filter.type || course?.type === filter.type)
  }), [data.sessions, filter, courseMap])

  const entityList = entity.type === 'teacher' ? data.teachers : entity.type === 'room' ? data.rooms : data.groups
  const activeEntityId = entityList.some((e) => e.id === entity.id) ? entity.id : entityList[0]?.id

  const exportIcs = () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OptiPlan//Emploi du temps//FR']
    for (const s of filteredSessions) {
      const course = courseMap.get(s.courseId)
      const room = data.rooms.find((r) => r.id === s.roomId)
      lines.push('BEGIN:VEVENT', `SUMMARY:${course?.name ?? 'Séance'} (${course?.type ?? ''})`,
        `LOCATION:${room?.name ?? ''}`, `DESCRIPTION:${course?.code ?? ''}`, 'END:VEVENT')
    }
    lines.push('END:VCALENDAR')
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'optiplan-emploi-du-temps.ics'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader
        title="Emploi du temps"
        subtitle="Grille hebdomadaire interactive, disponibilités et contrôle des conflits"
        actions={
          <>
            <Button variant="secondary" onClick={exportIcs}><Download size={15} /> Exporter</Button>
            <Button variant="primary" onClick={() => setModal({ open: true, session: null, slot: null })}><Plus size={15} /> Ajouter une séance</Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-9">
          <CardHeader
            title="Planning hebdomadaire"
            subtitle={`${filteredSessions.length} séances affichées`}
            action={metrics.hardConflicts > 0 ? <Badge variant="danger" dot>{metrics.hardConflicts} conflits</Badge> : <Badge variant="success" dot>Valide</Badge>}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <select className="input w-auto py-1.5 text-xs" value={filter.teacherId} onChange={(e) => setFilter((f) => ({ ...f, teacherId: e.target.value }))}>
                <option value="">Enseignant : tous</option>
                {data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select className="input w-auto py-1.5 text-xs" value={filter.roomId} onChange={(e) => setFilter((f) => ({ ...f, roomId: e.target.value }))}>
                <option value="">Salle : toutes</option>
                {data.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <select className="input w-auto py-1.5 text-xs" value={filter.groupId} onChange={(e) => setFilter((f) => ({ ...f, groupId: e.target.value }))}>
                <option value="">Groupe : tous</option>
                {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <select className="input w-auto py-1.5 text-xs" value={filter.type} onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value }))}>
                <option value="">Type : tous</option>
                {Object.entries(SESSION_TYPES).map(([key, meta]) => <option key={key} value={key}>{meta.short} — {meta.label}</option>)}
              </select>
              <button type="button" onClick={() => setFilter({ teacherId: '', roomId: '', groupId: '', type: '' })} className="btn-ghost text-xs" title="Réinitialiser les filtres"><FilterX size={14} /></button>
            </div>
            <AvailabilityLegend />
          </div>
          <WeeklyGrid
            data={data}
            sessions={filteredSessions}
            conflictIds={conflictIds}
            filters={filter}
            onSessionClick={(session) => setModal({ open: true, session, slot: null })}
            onEmptySlotClick={(day, slot) => setModal({ open: true, session: null, slot: { day, slot } })}
          />
        </Card>

        <div className="space-y-5 xl:col-span-3">
          <Card>
            <CardHeader title="Matrice de disponibilité" subtitle="État des créneaux par ressource" />
            <div className="space-y-3 px-5 py-4">
              <div className="grid grid-cols-2 gap-2">
                <select className="input py-1.5 text-xs" value={entity.type} onChange={(e) => setEntity({ type: e.target.value, id: '' })}>
                  <option value="teacher">Enseignant</option>
                  <option value="room">Salle</option>
                  <option value="group">Groupe</option>
                </select>
                <select className="input py-1.5 text-xs" value={activeEntityId} onChange={(e) => setEntity((prev) => ({ ...prev, id: e.target.value }))}>
                  {entityList.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="grid grid-cols-[44px_repeat(5,1fr)] border-b border-slate-100 bg-slate-50 py-1.5 text-center text-[10px] font-semibold text-slate-500">
                  <span />
                  {DAYS.map((d) => <span key={d.id}>{d.short}</span>)}
                </div>
                {SLOTS.filter((s) => !s.break).map((slot) => (
                  <div key={slot.id} className="grid grid-cols-[44px_repeat(5,1fr)] items-center border-b border-slate-50 last:border-0">
                    <span className="pl-2 text-[10px] tabular-nums text-slate-400">{slot.start}</span>
                    {DAYS.map((day) => {
                      const info = getAvailability(data, entity.type, activeEntityId, day.id, slot.id, data.sessions)
                      const color = STATUS_META[info.status].dot
                      return (
                        <div key={day.id} className="flex items-center justify-center py-1.5" title={`${day.label} ${slot.start} — ${info.label}`}>
                          <span className={`h-3 w-3 rounded-[3px] ${color} opacity-85`} />
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
              <AvailabilityLegend className="gap-2" />
            </div>
          </Card>

          <Card>
            <CardHeader title="Diagnostic des conflits" action={<Badge variant={metrics.hardConflicts ? 'danger' : 'success'}>{metrics.hardConflicts}</Badge>} />
            {metrics.conflicts.length === 0 ? (
              <EmptyState icon={ShieldCheck} title="Aucun conflit" description="Toutes les contraintes d'occupation et de disponibilité sont respectées." />
            ) : (
              <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
                {metrics.conflicts.map((conflict) => (
                  <button
                    key={conflict.id}
                    type="button"
                    onClick={() => {
                      const session = data.sessions.find((s) => s.id === conflict.sessionIds[0])
                      if (session) setModal({ open: true, session, slot: null })
                    }}
                    className="flex w-full items-start gap-2 px-4 py-2.5 text-left transition hover:bg-rose-50/50"
                  >
                    <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rose-500" />
                    <div className="min-w-0">
                      <p className="text-[11px] leading-snug text-slate-700">{conflict.message}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">{DAYS[conflict.day]?.label} · cliquer pour corriger</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <SessionModal
        open={modal.open}
        onClose={() => setModal({ open: false, session: null, slot: null })}
        data={data}
        sessions={data.sessions}
        session={modal.session}
        initialSlot={modal.slot}
        onSave={(payload) => (payload.id ? updateSession(payload.id, payload) : addSession(payload))}
        onDelete={removeSession}
        onToggleLock={toggleSessionLock}
      />
    </>
  )
}
