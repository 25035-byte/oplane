import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, Clock3, Plus, Sparkles, TrendingUp, Users,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { DAYS } from '../data/constants.js'
import { computeMetrics } from '../domain/metrics.js'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { AvailabilityLegend, WeeklyGrid } from '../components/schedule/WeeklyGrid.jsx'
import { SessionModal } from '../components/schedule/SessionModal.jsx'
import { Badge, Button, Card, CardHeader, PageHeader, StatCard } from '../components/ui/Primitives.jsx'

export function DashboardPage() {
  const data = useOptiPlanStore((s) => s.data)
  const addSession = useOptiPlanStore((s) => s.addSession)
  const updateSession = useOptiPlanStore((s) => s.updateSession)
  const removeSession = useOptiPlanStore((s) => s.removeSession)
  const toggleSessionLock = useOptiPlanStore((s) => s.toggleSessionLock)
  const runOptimization = useOptiPlanStore((s) => s.runOptimization)

  const [filter, setFilter] = useState({ teacherId: '', roomId: '', groupId: '' })
  const [modal, setModal] = useState({ open: false, session: null, slot: null })
  const [notice, setNotice] = useState(null)

  const metrics = useMemo(() => computeMetrics(data.sessions, data), [data])
  const conflictIds = useMemo(() => new Set(metrics.conflicts.flatMap((c) => c.sessionIds)), [metrics.conflicts])
  const filteredSessions = useMemo(() => data.sessions.filter((s) =>
    (!filter.teacherId || s.teacherId === filter.teacherId) &&
    (!filter.roomId || s.roomId === filter.roomId) &&
    (!filter.groupId || s.groupIds.includes(filter.groupId)),
  ), [data.sessions, filter])

  const todayIndex = Math.min(4, new Date().getDay() - 1)
  const today = todayIndex >= 0 ? todayIndex : 0
  const roomStatus = data.rooms.map((room) => {
    const s = data.sessions.find((x) => x.day === today && x.roomId === room.id &&
      x.startSlot <= 5 && 5 < x.startSlot + x.duration)
    return {
      ...room,
      status: s ? (s.locked ? 'locked' : s.status === 'optimized' ? 'optimized' : 'occupied') : 'available',
      session: s,
    }
  })

  const handleOptimize = () => {
    const result = runOptimization({ objective: 'balanced', objectiveLabel: 'Optimisation rapide' })
    setNotice(`${result.before.hardConflicts} → ${result.after.hardConflicts} conflits · score ${result.after.score}/100`)
  }

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle="Vue synthétique de la planification académique et des indicateurs d'optimisation"
        actions={
          <>
            <Button variant="secondary" onClick={() => setModal({ open: true, session: null, slot: null })}>
              <Plus size={15} /> Nouvelle séance
            </Button>
            <Button variant="primary" onClick={handleOptimize}>
              <Sparkles size={15} /> Optimiser le planning
            </Button>
          </>
        }
      />

      {notice && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span className="flex items-center gap-2"><CheckCircle2 size={15} /> Optimisation terminée : {notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-700 hover:underline">Fermer</button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Séances planifiées" value={metrics.totalSessions} sublabel={`${metrics.teachingHours}h d'enseignement / semaine`} icon={CalendarDays} tone="blue" />
        <StatCard label="Conflits actifs" value={metrics.hardConflicts} sublabel={metrics.hardConflicts ? 'Contraintes à résoudre' : 'Aucune violation détectée'} icon={AlertTriangle} tone={metrics.hardConflicts ? 'rose' : 'emerald'} />
        <StatCard label="Score d'optimisation" value={`${metrics.score}/100`} sublabel={`Pénalité douce : ${metrics.softPenalty}`} icon={TrendingUp} tone="indigo" />
        <StatCard label="Occupation des salles" value={`${metrics.roomUtilization}%`} sublabel={`${data.rooms.length} salles · ${data.groups.length} groupes`} icon={Users} tone="navy" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader
            title="Emploi du temps hebdomadaire"
            subtitle="Cliquez sur une séance pour la modifier ou sur un créneau libre pour en ajouter une"
            action={<Link to="/planning" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">Vue détaillée <ArrowRight size={13} /></Link>}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <select className="input w-auto py-1.5 text-xs" value={filter.teacherId} onChange={(e) => setFilter((f) => ({ ...f, teacherId: e.target.value, roomId: '', groupId: '' }))}>
                <option value="">Tous les enseignants</option>
                {data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select className="input w-auto py-1.5 text-xs" value={filter.roomId} onChange={(e) => setFilter((f) => ({ ...f, roomId: e.target.value, teacherId: '', groupId: '' }))}>
                <option value="">Toutes les salles</option>
                {data.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <select className="input w-auto py-1.5 text-xs" value={filter.groupId} onChange={(e) => setFilter((f) => ({ ...f, groupId: e.target.value, teacherId: '', roomId: '' }))}>
                <option value="">Tous les groupes</option>
                {data.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <AvailabilityLegend />
          </div>
          <WeeklyGrid
            data={data}
            sessions={filteredSessions}
            conflictIds={conflictIds}
            filters={filter}
            compact
            onSessionClick={(session) => setModal({ open: true, session, slot: null })}
            onEmptySlotClick={(day, slot) => setModal({ open: true, session: null, slot: { day, slot } })}
          />
        </Card>

        <div className="space-y-5 xl:col-span-4">
          <Card>
            <CardHeader title="Disponibilité des salles" subtitle={`${DAYS[today].label} · 13:00`} />
            <div className="divide-y divide-slate-100">
              {roomStatus.map((room) => {
                const meta = {
                  available: { label: 'Disponible', dot: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50' },
                  occupied: { label: 'Occupée', dot: 'bg-rose-500', text: 'text-rose-700', bg: 'bg-rose-50' },
                  optimized: { label: 'Optimisée', dot: 'bg-indigo-500', text: 'text-indigo-700', bg: 'bg-indigo-50' },
                  locked: { label: 'Verrouillée', dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
                }[room.status]
                return (
                  <div key={room.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-800">{room.name}</p>
                      <p className="truncate text-[10px] text-slate-400">{room.session ? data.courses.find((c) => c.id === room.session.courseId)?.name : `${room.type} · ${room.capacity} pl.`}</p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-medium ${meta.bg} ${meta.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} /> {meta.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Conflits à traiter"
              action={metrics.hardConflicts > 0 ? <Badge variant="danger">{metrics.hardConflicts}</Badge> : <Badge variant="success" dot>OK</Badge>}
            />
            {metrics.conflicts.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-8 text-center">
                <CheckCircle2 size={26} className="text-emerald-500" />
                <p className="mt-2 text-xs font-medium text-slate-700">Planning sans conflit</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Toutes les contraintes matérielles sont satisfaites.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {metrics.conflicts.slice(0, 5).map((conflict) => (
                  <div key={conflict.id} className="flex items-start gap-2.5 px-5 py-2.5">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rose-500" />
                    <p className="text-[11px] leading-relaxed text-slate-700">{conflict.message}</p>
                  </div>
                ))}
                {metrics.conflicts.length > 5 && (
                  <Link to="/planning" className="block px-5 py-2.5 text-center text-xs font-medium text-brand-600 hover:bg-slate-50">
                    Voir les {metrics.conflicts.length} conflits
                  </Link>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Charge horaire par jour" subtitle="Répartition des heures d'enseignement" action={<Clock3 size={16} className="text-slate-400" />} />
          <div className="h-56 px-3 pb-3 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.dailyLoad} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="loadFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }} />
                <Area type="monotone" dataKey="hours" name="Heures" stroke="#2563eb" strokeWidth={2} fill="url(#loadFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Utilisation des salles" subtitle="Heures occupées par salle sur la semaine" />
          <div className="h-56 px-3 pb-3 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.roomLoad} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} interval={0} angle={-18} textAnchor="end" height={44} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }} />
                <Bar dataKey="hours" name="Heures" fill="#1e357b" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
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
