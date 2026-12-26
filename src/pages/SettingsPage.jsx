import { useRef, useState } from 'react'
import { Download, RotateCcw, Save, Settings2, ShieldCheck, Upload } from 'lucide-react'
import { useOptiPlanStore } from '../store/useOptiPlanStore.js'
import { Button, Card, CardHeader, PageHeader } from '../components/ui/Primitives.jsx'

export function SettingsPage() {
  const data = useOptiPlanStore((s) => s.data)
  const updateSettings = useOptiPlanStore((s) => s.updateSettings)
  const resetData = useOptiPlanStore((s) => s.resetData)
  const importData = useOptiPlanStore((s) => s.importData)
  const fileRef = useRef(null)
  const [form, setForm] = useState({
    institution: data.settings.institution,
    academicYear: data.settings.academicYear,
    semester: data.settings.semester,
  })
  const [message, setMessage] = useState(null)

  const notify = (text) => { setMessage(text); window.setTimeout(() => setMessage(null), 3500) }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'optiplan-donnees.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const onImport = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const ok = importData(JSON.parse(String(reader.result)))
        notify(ok ? 'Données importées avec succès.' : 'Format de fichier invalide.')
      } catch {
        notify('Impossible de lire le fichier JSON.')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Configuration de l'établissement et gestion des données locales" />

      {message && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-800">
          <ShieldCheck size={15} /> {message}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Informations académiques" subtitle="Affichées dans l'en-tête et les rapports" action={<Settings2 size={16} className="text-slate-400" />} />
          <div className="space-y-4 p-5">
            <div><label className="label">Établissement</label><input className="input" value={form.institution} onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Année universitaire</label><input className="input" value={form.academicYear} onChange={(e) => setForm((f) => ({ ...f, academicYear: e.target.value }))} /></div>
              <div><label className="label">Semestre</label><input className="input" value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))} /></div>
            </div>
            <Button variant="primary" onClick={() => { updateSettings(form); notify('Paramètres enregistrés.') }}><Save size={15} /> Enregistrer</Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Persistance & sauvegarde" subtitle="Stockage local (LocalStorage) automatique" />
          <div className="space-y-4 p-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-600">
              <p className="font-medium text-slate-800">État de la base locale</p>
              <p className="mt-1">{data.sessions.length} séances · {data.courses.length} cours · {data.rooms.length} salles · {data.teachers.length} enseignants · {data.groups.length} groupes</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={exportJson}><Download size={15} /> Exporter JSON</Button>
              <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload size={15} /> Importer JSON</Button>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={onImport} />
            </div>
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              <Button variant="danger" onClick={() => {
                if (window.confirm('Réinitialiser toutes les données avec le jeu de démonstration ?')) {
                  resetData()
                  setForm({ institution: 'SupNum — Nouakchott', academicYear: '2026–2027', semester: 'Semestre 1' })
                  notify('Données réinitialisées.')
                }
              }}><RotateCcw size={15} /> Réinitialiser les données</Button>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="À propos d'OptiPlan" subtitle="Gestion et contrôle de la planification académique" />
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          {[
            { title: 'Planification', text: 'Grille hebdomadaire interactive pour organiser les séances par jour, créneau, salle, enseignant et groupe.' },
            { title: 'Contrôle des conflits', text: 'Détection en temps réel des chevauchements d’agents, des capacités insuffisantes et des dépassements de quota horaire.' },
            { title: 'Données locales', text: 'Persistance automatique dans le navigateur avec export et import JSON pour la sauvegarde et le transfert.' },
          ].map((item) => (
            <div key={item.title} className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4">
              <p className="text-xs font-semibold text-navy-800">{item.title}</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
