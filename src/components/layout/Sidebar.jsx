import { NavLink } from 'react-router-dom'
import {
  BarChart3, CalendarDays, Database, LayoutDashboard, Settings2, ShieldAlert, Sparkles, X,
} from 'lucide-react'

const NAV = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/planning', label: 'Emploi du temps', icon: CalendarDays, badge: 'conflicts' },
  { to: '/optimisation', label: 'Optimisation', icon: Sparkles },
  { to: '/ressources', label: 'Ressources', icon: Database },
  { to: '/contraintes', label: 'Contraintes', icon: ShieldAlert },
  { to: '/statistiques', label: 'Statistiques', icon: BarChart3 },
  { to: '/parametres', label: 'Paramètres', icon: Settings2 },
]

export function Sidebar({ open, onClose, conflictCount }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-900/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-800 text-slate-200 transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-sm">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <path d="M17.5 14v7M14 17.5h7" />
              </svg>
            </div>
            <div>
              <p className="text-[15px] font-semibold tracking-tight text-white">OptiPlan</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-navy-300">Recherche opérationnelle</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-navy-200 hover:bg-white/10 lg:hidden" aria-label="Fermer le menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-navy-300">Navigation</p>
          <div className="space-y-1">
            {NAV.map(({ to, label, icon: Icon, badge, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-sm'
                      : 'text-navy-100 hover:bg-white/[0.07] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon size={17} className={isActive ? 'text-white' : 'text-navy-300 group-hover:text-white'} />
                      {label}
                    </span>
                    {badge === 'conflicts' && conflictCount > 0 && (
                      <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${isActive ? 'bg-white/20 text-white' : 'bg-rose-500/90 text-white'}`}>
                        {conflictCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="mt-8 rounded-lg border border-white/10 bg-white/[0.04] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Moteur d'optimisation actif
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-navy-200">
              minimisation pondérée des conflits · MRV + recherche locale
            </p>
            <NavLink to="/optimisation" onClick={onClose} className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-300 hover:text-white">
              Lancer une résolution →
            </NavLink>
          </div>
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/25 text-[11px] font-semibold text-blue-200">OP</div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">Administration</p>
              <p className="truncate text-[10px] text-navy-300">SupNum · Scolarité</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
