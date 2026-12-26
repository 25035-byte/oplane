import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react'
import { Badge } from '../ui/Primitives.jsx'

export function Topbar({ settings, conflictCount, onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-5 backdrop-blur-sm lg:px-7">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onMenuClick} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Ouvrir le menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
          <span className="font-medium text-navy-800">{settings.institution}</span>
          <span className="text-slate-300">/</span>
          <span>{settings.semester}</span>
          <span className="text-slate-300">/</span>
          <span>{settings.academicYear}</span>
        </div>
        <span className="text-xs font-semibold text-navy-800 sm:hidden">OptiPlan</span>
      </div>

      <div className="flex items-center gap-3">
        {conflictCount > 0 ? (
          <Link to="/planning" className="hidden items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100 sm:inline-flex">
            <AlertTriangle size={14} />
            {conflictCount} conflit{conflictCount > 1 ? 's' : ''} détecté{conflictCount > 1 ? 's' : ''}
          </Link>
        ) : (
          <Badge variant="success" dot className="hidden sm:inline-flex">
            <CheckCircle2 size={12} className="mr-0.5" /> Planning valide
          </Badge>
        )}
        <Link to="/optimisation" className="btn-primary hidden py-1.5 text-xs md:inline-flex">
          <Sparkles size={14} />
          Optimiser
        </Link>
        <div className="hidden h-5 w-px bg-slate-200 md:block" />
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-800 text-[11px] font-semibold text-white">AD</div>
          <div className="hidden leading-tight xl:block">
            <p className="text-xs font-medium text-slate-800">A. Deyah</p>
            <p className="text-[10px] text-slate-500">Planificateur</p>
          </div>
        </div>
      </div>
    </header>
  )
}
