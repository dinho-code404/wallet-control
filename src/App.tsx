import { Suspense, lazy } from 'react'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeSync } from './app/ThemeSync'
import { AppShell } from './app/AppShell'
import { AuroraBackground } from './components/ui/AuroraBackground'
import { t } from './lib/i18n'
import { OnboardingGate } from './features/onboarding/OnboardingGate'
import { SyncManager } from './app/SyncManager'

const DashboardPage = lazy(() =>
  import('./features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const OperationsPage = lazy(() =>
  import('./features/operations/OperationsPage').then((m) => ({ default: m.OperationsPage })),
)
const BudgetPage = lazy(() =>
  import('./features/budget/BudgetPage').then((m) => ({ default: m.BudgetPage })),
)
const GoalsPage = lazy(() =>
  import('./features/goals/GoalsPage').then((m) => ({ default: m.GoalsPage })),
)
const SavedPage = lazy(() =>
  import('./features/saved/SavedPage').then((m) => ({ default: m.SavedPage })),
)
const StatsPage = lazy(() =>
  import('./features/stats/StatsPage').then((m) => ({ default: m.StatsPage })),
)
const SettingsPage = lazy(() =>
  import('./features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const LoginPage = lazy(() =>
  import('./features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const ResetPasswordPage = lazy(() =>
  import('./features/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
)
const AdminPage = lazy(() =>
  import('./features/admin/AdminPage').then((m) => ({ default: m.AdminPage })),
)
const DesignPage = lazy(() =>
  import('./features/design/DesignPage').then((m) => ({ default: m.DesignPage })),
)

function PageFallback() {
  return (
    <div className="grid min-h-[40dvh] place-items-center">
      <p className="text-sm text-ink-faint" role="status">
        {t('common.loading')}…
      </p>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ThemeSync />
        <SyncManager />
        <OnboardingGate />
        <AuroraBackground />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="operations" element={<OperationsPage />} />
              <Route path="budget" element={<BudgetPage />} />
              <Route path="goals" element={<GoalsPage />} />
              <Route path="saved" element={<SavedPage />} />
              <Route path="stats" element={<StatsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="/design" element={<DesignPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  )
}
