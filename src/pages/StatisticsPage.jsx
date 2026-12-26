import { useMemo } from 'react'
import { Activity, BarChart3, CalendarRange, CheckCircle2, Clock3, Users } from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { DAYS } from '../data/constants.js'
import { computeMetrics } from '../domain/metrics.js'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { Badge, Card, CardHeader, PageHeader, StatCard } from '../components/ui/Primitives.jsx'
import { formatDateTime } from '../utils/format.js'

const TYPE_COLORS = { CM: '#2563eb', TD: '#10b981', TP: '#7c3aed' }

export function StatisticsPage() {
  const data = useOptiPlanStore((s) => s.data)
  const metrics = useMemo(() => computeMetrics(data.sessions, data), [data])
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c])), [data.courses])

  const byDayType = DAYS.map((day) => {
    const row = { day: day.short }
    for (const type of Object.keys(TYPE_COLORS)) {
      row[type] = data.sessions
        .filter((s) => s.day === day.id && courseMap.get(s.courseId)?.type === type)
        .reduce((sum, s) => sum + s.duration, 0)
    }
    return row
  })

  const typeDistribution = Object.keys(TYPE_COLORS).map((type) => ({
    name: type,
    value: data.sessions.filter((s) => courseMap.get(s.courseId)?.type === type).reduce((sum, s) => sum + s.duration, 0),
    color: TYPE_COLORS[type],
  }))

  const historyData = [...data.history].reverse().map((h) => ({
    date: formatDateTime(h.date).split(' ')[0],
    avant: h.before,
    apres: h.after,
    occupation: h.utilization,
  }))

  const avgRoomUse = metrics.roomLoad.length
    ? Math.round(metrics.roomLoad.reduce((sum, r) => sum + r.utilization, 0) / metrics.roomLoad.length)
    : 0

  return (
    <>
      <PageHeader
        title="Statistiques & analyses"
        subtitle="Indicateurs de charge, d'occupation et d'efficacité de l'optimisation"
        badge={<Badge variant="info" dot>{data.settings.academicYear}</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Volume horaire" value={`${metrics.teachingHours} h`} sublabel={`${metrics.totalSessions} séances / semaine`} icon={Clock3} tone="blue" />
        <StatCard label="Occupation moyenne" value={`${avgRoomUse}%`} sublabel={`${metrics.roomUtilization}% taux global pondéré`} icon={CalendarRange} tone="navy" />
        <StatCard label="Enseignants actifs" value={data.teachers.length} sublabel={`${data.groups.length} groupes · ${data.courses.length} cours`} icon={Users} tone="indigo" />
        <StatCard label="Conformité" value={metrics.hardConflicts === 0 ? '100%' : `${Math.max(0, 100 - metrics.hardConflicts * 10)}%`} sublabel={`${metrics.hardConflicts} conflit(s) ouvert(s)`} icon={CheckCircle2} tone={metrics.hardConflicts ? 'rose' : 'emerald'} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Répartition horaire par jour et type" subtitle="Heures de CM, TD et TP" />
          <div className="h-64 px-3 pb-3 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDayType} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {Object.entries(TYPE_COLORS).map(([type, color]) => (
                  <Bar key={type} dataKey={type} stackId="a" fill={color} radius={type === 'TP' ? [4, 4, 0, 0] : undefined} barSize={34} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Répartition des volumes par type" subtitle="Heures planifiées (CM / TD / TP)" />
          <div className="flex h-64 items-center px-3 pb-3 pt-4">
            <div className="h-full w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeDistribution} dataKey="value" nameKey="name" innerRadius={48} outerRadius={82} paddingAngle={3} stroke="none">
                    {typeDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-3 pr-4">
              {typeDistribution.map((entry) => (
                <div key={entry.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: entry.color }} /> {entry.name}</span>
                  <span className="font-semibold text-navy-800">{entry.value} h</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Charge des enseignants" subtitle="Heures planifiées par rapport au quota hebdomadaire" action={<Users size={16} className="text-slate-400" />} />
          <div className="space-y-3 p-5">
            {metrics.teacherLoad.map((t) => {
              const pct = Math.min(100, Math.round((t.hours / t.maxHours) * 100))
              const over = t.hours > t.maxHours
              return (
                <div key={t.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{t.name}</span>
                    <span className={over ? 'font-semibold text-rose-600' : 'text-slate-500'}>{t.hours} / {t.maxHours} h</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${over ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-brand-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Évolution des optimisations" subtitle="Conflits avant / après et taux d'occupation" action={<Activity size={16} className="text-slate-400" />} />
          <div className="h-64 px-3 pb-3 pt-4">
            {historyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="avant" name="Conflits avant" stroke="#f43f5e" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="apres" name="Conflits après" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="occupation" name="Occupation %" stroke="#2563eb" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">Aucun historique disponible</div>
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Occupation détaillée des salles" subtitle="Capacité et taux d'utilisation hebdomadaire" action={<BarChart3 size={16} className="text-slate-400" />} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
              <tr><th className="px-5 py-2.5">Salle</th><th className="px-5 py-2.5">Type</th><th className="px-5 py-2.5">Heures</th><th className="px-5 py-2.5">Utilisation</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.roomLoad.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-2.5 font-medium text-slate-800">{r.name}</td>
                  <td className="px-5 py-2.5 text-slate-500">{r.type}</td>
                  <td className="px-5 py-2.5 text-slate-600">{r.hours} h</td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${r.utilization}%` }} /></div>
                      <span className="tabular-nums text-slate-600">{r.utilization}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
