import * as React from 'react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { ToastProvider } from '@/components/ui/toast'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { AttendancePage } from '@/pages/AttendancePage'
import { BatchesPage } from '@/pages/BatchesPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ReportsPage } from '@/pages/ReportsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { StudentsPage } from '@/pages/StudentsPage'
import { SubjectsPage } from '@/pages/SubjectsPage'
import { TeachersPage } from '@/pages/TeachersPage'
import { TestsPage } from '@/pages/TestsPage'
import { AppStoreProvider } from '@/store/useAppStore'
import type { NavSection } from '@/types/domain'

interface NavigationContext {
  batchId?: string
  studentId?: string
  testId?: string
  reportType?: 'test' | 'monthly'
}

export function App() {
  const [activeSection, setActiveSection] = React.useState<NavSection>('dashboard')
  const [navContext, setNavContext] = React.useState<NavigationContext>({})

  const handleNavigate = (section: NavSection, context?: NavigationContext) => {
    setNavContext(context ?? {})
    setActiveSection(section)
  }

  return (
    <ToastProvider>
      <AppStoreProvider>
        <AdminLayout
          activeSection={activeSection}
          onNavigate={(section) => handleNavigate(section)}
        >
          {activeSection === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
          {activeSection === 'students' && (
            <StudentsPage
              initialBatchId={navContext.batchId}
              initialStudentId={navContext.studentId}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'batches' && <BatchesPage onNavigate={handleNavigate} />}
          {activeSection === 'subjects' && (
            <SubjectsPage initialBatchId={navContext.batchId} />
          )}
          {activeSection === 'attendance' && <AttendancePage />}
          {activeSection === 'tests' && <TestsPage />}
          {activeSection === 'analytics' && <AnalyticsPage />}
          {activeSection === 'reports' && (
            <ReportsPage
              initialStudentId={navContext.studentId}
              initialTestId={navContext.testId}
              initialReportType={navContext.reportType}
            />
          )}
          {activeSection === 'teachers' && <TeachersPage />}
          {activeSection === 'settings' && <SettingsPage />}
        </AdminLayout>
      </AppStoreProvider>
    </ToastProvider>
  )
}

export default App
