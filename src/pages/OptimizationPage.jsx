import { useMemo, useState } from 'react'
import {
  Activity, ArrowRight, CheckCircle2, Cpu, Layers, Lock, Play, ShieldCheck, SlidersHorizontal, Sparkles,
} from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { computeMetrics } from '../domain/metrics.js'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { Badge, Button, Card, CardHeader, PageHeader, StatCard } from '../components/ui/Primitives.jsx'
import { formatDateTime, formatDuration } from '../utils/format.js'

const OBJECTIVES = [
  { id: 'balanced', label: 'Équilibrage de charge', description: 'Réduit les trous et répartit équitablement les heures' },
  { id: 'minimal-conflicts', label: 'Minimisation des conflits', description: 'Priorise la satisfaction stricte des contraintes matérielles' },
  { id: 'max-utilization', label: 'Optimisation des salles', description: 'Favorise l’adéquation capacité / type de salle' },
]

export function OptimizationPage() {
  const data = useOptiPlanStore((s) => s.data)
  const lastResult = useOptiPlanStore((s) => s.lastResult)
  const runOptimization = useOptiPlanStore((s) => s.runOptimization)

  const [objective, setObjective] = useState('balanced')
  const [iterations, setIterations] = useState(160)
  const [seed, setSeed] = useState(42)
  const [respectLocked, setRespectLocked] = useState(true)
  const [running, setRunning] = useState(false)

  const metrics = useMemo(() => computeMetrics(data.sessions, data), [data])
  const activeResult = lastResult

  const handleRun = () => {
    setRunning(true)
    window.setTimeout(() => {
      runOptimization({
        objective,
        maxIterations: iterations,
        seed,
        respectLocked,
        objectiveLabel: OBJECTIVES.find((o) => o.id === objective)?.label,
      })
      setRunning(false)
    }, 260)
  }

  const convergence = activeResult?.convergence ?? []

  return (
    <>
      <PageHeader
        title="Moteur d'optimisation"
        subtitle="Résolution contrainte par minimisation pondérée (MRV + recherche locale)"
        actions={<Badge variant="purple" dot>{data.constraints.length} contraintes modélisées</Badge>}
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader title="Configuration de la résolution" subtitle="Paramètres du modèle d'optimisation" action={<SlidersHorizontal size={16} className="text-slate-400" />} />
          <div className="space-y-5 p-5">
            <div>
              <label className="label">Fonction objectif</label>
              <div className="space-y-2">
                {OBJECTIVES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setObjective(opt.id)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition ${
                      objective === opt.id ? 'border-brand-500 bg-blue-50/60 ring-1 ring-brand-500/20' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${objective === opt.id ? 'border-brand-500 bg-brand-500' : 'border-slate-300'}`}>
                      {objective === opt.id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-slate-800">{opt.label}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">{opt.description}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="iterations" className="text-xs font-medium text-slate-600">Itérations de recherche locale</label>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-navy-800">{iterations}</span>
              </div>
              <input id="iterations" type="range" min={40} max={500} step={20} value={iterations} onChange={(e) => setIterations(Number(e.target.value))} className="w-full accent-brand-500" />
              <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>40</span><span>500</span></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Graine aléatoire</label>
                <input type="number" className="input py-1.5 text-xs" value={seed} onChange={(e) => setSeed(Number(e.target.value))} />
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 pb-2 text-xs font-medium text-slate-600">
                  <input type="checkbox" checked={respectLocked} onChange={(e) => setRespectLocked(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500" />
                  <Lock size={13} /> Respecter les créneaux fixés
                </label>
              </div>
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={handleRun} disabled={running}>
              {running ? <Activity size={16} className="animate-pulse" /> : <Play size={15} />}
              {running ? 'Résolution en cours…' : 'Lancer l’optimisation'}
            </Button>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-navy-800"><Cpu size={14} className="text-brand-500" /> Modèle de contraintes</p>
              <ul className="mt-2 space-y-1.5 text-[11px] text-slate-600">
                <li><strong className="text-slate-800">Contraintes fortes :</strong> unicité enseignant / salle / groupe, capacité, disponibilités, créneaux verrouillés</li>
                <li><strong className="text-slate-800">Objectifs souples :</strong> continuité des journées, adéquation du type de salle, équilibrage de charge, préférences horaires</li>
              </ul>
            </div>
          </div>
        </Card>

        <div className="space-y-5 xl:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Conflits actuels" value={metrics.hardConflicts} sublabel="Contraintes fortes violées" icon={ShieldCheck} tone={metrics.hardConflicts ? 'rose' : 'emerald'} />
            <StatCard label="Score de qualité" value={`${metrics.score}/100`} sublabel={`Pénalité souple : ${metrics.softPenalty}`} icon={Sparkles} tone="indigo" />
          </div>

          {activeResult ? (
            <Card>
              <CardHeader
                title="Résultat de la dernière résolution"
                subtitle={`${activeResult.algorithm} · ${activeResult.iterations} itérations · ${activeResult.acceptedMoves} améliorations acceptées`}
                action={<Badge variant={activeResult.success ? 'success' : 'warning'} dot>{activeResult.success ? 'Solution optimale' : 'Amélioration partielle'}</Badge>}
              />
              <div className="grid divide-y divide-slate-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                {[
                  { label: 'Conflits', before: activeResult.before.hardConflicts, after: activeResult.after.hardConflicts },
                  { label: 'Score', before: `${activeResult.before.score}`, after: `${activeResult.after.score}` },
                  { label: 'Occupation', before: `${activeResult.before.roomUtilization}%`, after: `${activeResult.after.roomUtilization}%` },
                  { label: 'Pénalité souple', before: activeResult.before.softPenalty, after: activeResult.after.softPenalty },
                ].map((item) => (
                  <div key={item.label} className="p-4 text-center">
                    <p className="text-[11px] font-medium text-slate-500">{item.label}</p>
                    <div className="mt-2 flex items-center justify-center gap-2 text-sm">
                      <span className="text-slate-400 line-through">{item.before}</span>
                      <ArrowRight size={13} className="text-slate-300" />
                      <span className="font-semibold text-navy-800">{item.after}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-2.5 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-600" /> {activeResult.improvements.conflictsResolved} conflit(s) résolu(s) · temps de calcul {formatDuration(activeResult.durationMs)}</span>
                {activeResult.unplacedCount > 0 && <span className="font-medium text-amber-600">{activeResult.unplacedCount} séance(s) non placée(s)</span>}
              </div>
            </Card>
          ) : (
            <Card className="flex items-center justify-center p-10 text-center">
              <div>
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Sparkles size={20} /></div>
                <p className="mt-3 text-sm font-semibold text-slate-800">Prêt à résoudre le planning</p>
                <p className="mt-1 text-xs text-slate-500">Lancez une optimisation pour comparer l'avant / après et visualiser la convergence.</p>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title="Convergence de l'objectif" subtitle="Évolution du score de faisabilité au fil des itérations" action={<Layers size={16} className="text-slate-400" />} />
            <div className="h-56 px-3 pb-3 pt-4">
              {convergence.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={convergence} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="iteration" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }} />
                    <Line type="monotone" dataKey="score" name="Score / 100" stroke="#2563eb" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">Aucune donnée de convergence disponible</div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-5">
        <CardHeader title="Historique des résolutions" subtitle="Journal des exécutions du moteur" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-2.5">Date</th>
                <th className="px-5 py-2.5">Objectif</th>
                <th className="px-5 py-2.5">Conflits</th>
                <th className="px-5 py-2.5">Occupation</th>
                <th className="px-5 py-2.5">Durée</th>
                <th className="px-5 py-2.5">Algorithme</th>
                <th className="px-5 py-2.5">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.history.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50/60">
                  <td className="whitespace-nowrap px-5 py-2.5 text-slate-600">{formatDateTime(h.date)}</td>
                  <td className="px-5 py-2.5 font-medium text-slate-800">{h.objective}</td>
                  <td className="px-5 py-2.5"><span className="text-slate-400">{h.before}</span> → <span className={h.after === 0 ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-600'}>{h.after}</span></td>
                  <td className="px-5 py-2.5 text-slate-600">{h.utilization ?? '—'}%</td>
                  <td className="px-5 py-2.5 text-slate-500">{formatDuration(h.durationMs)}</td>
                  <td className="px-5 py-2.5 text-slate-500">{h.algorithm}</td>
                  <td className="px-5 py-2.5"><Badge variant="success" dot>Terminé</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
