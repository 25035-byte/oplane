import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { PlanningPage } from './pages/PlanningPage.jsx'
import { OptimizationPage } from './pages/OptimizationPage.jsx'
import { ResourcesPage } from './pages/ResourcesPage.jsx'
import { ConstraintsPage } from './pages/ConstraintsPage.jsx'
import { StatisticsPage } from './pages/StatisticsPage.jsx'
import { SettingsPage } from './pages/SettingsPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="planning" element={<PlanningPage />} />
          <Route path="optimisation" element={<OptimizationPage />} />
          <Route path="ressources" element={<ResourcesPage />} />
          <Route path="contraintes" element={<ConstraintsPage />} />
          <Route path="statistiques" element={<StatisticsPage />} />
          <Route path="parametres" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
