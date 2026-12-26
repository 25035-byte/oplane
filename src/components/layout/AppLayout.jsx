import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { computeMetrics } from '../../domain/metrics.js'
import { useOptiPlanStore } from '../../store/useOptiPlanStore.js'
import { Sidebar } from './Sidebar.jsx'
import { Topbar } from './Topbar.jsx'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const data = useOptiPlanStore((s) => s.data)
  const location = useLocation()
  const metrics = computeMetrics(data.sessions, data)

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} conflictCount={metrics.hardConflicts} />
      <div className="lg:pl-64">
        <Topbar
          settings={data.settings}
          conflictCount={metrics.hardConflicts}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main key={location.pathname} className="mx-auto max-w-[1500px] px-5 py-6 lg:px-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
