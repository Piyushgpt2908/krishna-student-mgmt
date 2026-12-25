import * as React from 'react'
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { NavSection } from '@/types/domain'

interface NavItem {
  id: NavSection
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'batches', label: 'Courses & Batches', icon: Layers },
  { id: 'subjects', label: 'Subject Management', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'tests', label: 'Tests & Marks', icon: ClipboardList },
  { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
  { id: 'reports', label: 'Student Reports', icon: FileText },
  { id: 'teachers', label: 'Teachers', icon: UserCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
]

interface AdminLayoutProps {
  activeSection: NavSection
  onNavigate: (section: NavSection) => void
  children: React.ReactNode
}

export function AdminLayout({ activeSection, onNavigate, children }: AdminLayoutProps) {
  const { state } = useAppStore()
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const activeYear = state.academicYears.find((y) => y.isActive) ?? state.academicYears[0]
  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0]

  const handleNav = (id: NavSection) => {
    onNavigate(id)
    setMobileOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#172033]">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-[#17365D] text-white transition-[width,transform] duration-200',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className={cn('flex items-center gap-2.5 overflow-hidden', collapsed && 'justify-center w-full')}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight text-white">
                  Krishna Coaching
                </p>
                <p className="truncate text-[11px] text-slate-300">
                  Vikhroli, Mumbai • DEMO
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-slate-200/85 hover:bg-white/10 hover:text-white',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Footer / Collapse */}
        <div className="border-t border-white/10 p-3">
          {!collapsed && (
            <div className="mb-2.5 rounded-lg bg-white/8 px-3 py-2 text-[11px] text-slate-200">
              <div className="flex items-center justify-between">
                <span className="font-medium text-white">Academic Year</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                  {activeYear?.label ?? '2026-27'}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-300">
                LocalStorage Demo • Supabase-ready
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={cn(
              'hidden w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white lg:flex cursor-pointer',
              collapsed && 'justify-center px-2'
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col transition-[padding] duration-200',
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        )}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-[#172033] sm:text-lg">
                  {currentNav.label}
                </h1>
                <Badge variant="warning" className="text-[10px] uppercase tracking-wider">
                  DEMO
                </Badge>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                {state.settings.instituteName} • {state.settings.branchName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="navy" className="hidden sm:inline-flex">
              AY {activeYear?.label ?? '2026-27'}
            </Badge>
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Admin Panel</span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
