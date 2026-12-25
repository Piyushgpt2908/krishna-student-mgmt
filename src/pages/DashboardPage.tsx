import * as React from 'react'
import {
  AlertTriangle,
  Award,
  CalendarCheck,
  ClipboardList,
  Layers,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate, formatPercent, getTodayISO } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { NavSection } from '@/types/domain'
import {
  computeBatchAnalytics,
  computeStudentAnalytics,
  getBatchDisplayName,
} from '@/utils/analytics'

interface DashboardPageProps {
  onNavigate: (
    section: NavSection,
    context?: { studentId?: string; batchId?: string }
  ) => void
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { state } = useAppStore()
  const today = getTodayISO()

  const metrics = React.useMemo(() => {
    const activeStudents = state.students.filter((s) => s.status === 'Active')
    const activeBatches = state.batches.filter((b) => b.isActive)
    const activeTeachers = state.teachers.filter((t) => t.status === 'Active')

    const studentAnalyticsList = activeStudents.map((s) => computeStudentAnalytics(s, state))

    const attValues = studentAnalyticsList
      .map((a) => a.attendance.percentage)
      .filter((p): p is number => p !== null)
    const averageAttendance =
      attValues.length > 0 ? attValues.reduce((a, b) => a + b, 0) / attValues.length : null

    const acadValues = studentAnalyticsList
      .map((a) => a.weightedAveragePercent)
      .filter((p): p is number => p !== null)
    const averageAcademic =
      acadValues.length > 0 ? acadValues.reduce((a, b) => a + b, 0) / acadValues.length : null

    // Today's attendance (fallback clearly if no sessions on exact system date)
    const todaySessions = state.attendanceSessions.filter((s) => s.date === today)
    let todayAttPct: number | null = null
    let todayAttressedCount = 0
    if (todaySessions.length > 0) {
      const sesIds = new Set(todaySessions.map((s) => s.id))
      const recs = state.attendanceRecords.filter((r) => sesIds.has(r.sessionId))
      todayAttressedCount = recs.length
      const presentOrLate = recs.filter(
        (r) => r.status === 'Present' || r.status === 'Late'
      ).length
      todayAttPct = recs.length > 0 ? (presentOrLate / recs.length) * 100 : null
    }

    const conductedTests = state.tests.filter(
      (t) => t.testDate <= today || state.testMarks.some((m) => m.testId === t.id)
    )
    const upcomingTests = state.tests
      .filter((t) => t.testDate > today)
      .sort((a, b) => a.testDate.localeCompare(b.testDate))

    const lowAttendanceAlerts = studentAnalyticsList
      .filter(
        (a) =>
          a.attendance.percentage !== null &&
          a.attendance.percentage < state.settings.lowAttendanceThreshold
      )
      .sort((a, b) => (a.attendance.percentage ?? 0) - (b.attendance.percentage ?? 0))

    const attentionStudents = studentAnalyticsList.filter((a) => {
      const lowAtt =
        a.attendance.percentage !== null &&
        a.attendance.percentage < state.settings.lowAttendanceThreshold
      const lowAcad =
        a.weightedAveragePercent !== null &&
        a.weightedAveragePercent < state.settings.passingDefaultPercent + 10
      return lowAtt || lowAcad
    })

    const recentAdmissions = [...state.students]
      .sort((a, b) => b.admissionDate.localeCompare(a.admissionDate))
      .slice(0, 5)

    const batchChartData = state.batches.map((b) => {
      const ba = computeBatchAnalytics(b, state)
      return {
        batch: b.code,
        attendance: Number((ba.averageAttendancePercent ?? 0).toFixed(1)),
        academic: Number((ba.averageAcademicPercent ?? 0).toFixed(1)),
      }
    })

    // Attendance trend by session date (last 10 distinct session dates)
    const dateGroups = new Map<string, { attended: number; total: number }>()
    for (const ses of state.attendanceSessions) {
      const recs = state.attendanceRecords.filter((r) => r.sessionId === ses.id)
      const entry = dateGroups.get(ses.date) ?? { attended: 0, total: 0 }
      entry.total += recs.length
      entry.attended += recs.filter(
        (r) => r.status === 'Present' || r.status === 'Late'
      ).length
      dateGroups.set(ses.date, entry)
    }
    const attendanceTrendData = Array.from(dateGroups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10)
      .map(([d, v]) => ({
        date: d.slice(5),
        attendance: v.total > 0 ? Number(((v.attended / v.total) * 100).toFixed(1)) : 0,
      }))

    return {
      totalActiveStudents: activeStudents.length,
      totalBatches: activeBatches.length,
      totalTeachers: activeTeachers.length,
      todaySessions,
      todayAttPct,
      todayAttressedCount,
      averageAttendance,
      testsConducted: conductedTests.length,
      averageAcademic,
      attentionCount: attentionStudents.length,
      upcomingTests,
      lowAttendanceAlerts,
      recentAdmissions,
      batchChartData,
      attendanceTrendData,
    }
  }, [state, today])

  const batchMap = new Map(state.batches.map((b) => [b.id, b]))
  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]))

  return (
    <div className="space-y-6">
      {/* 8 Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('students')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Active Students</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">
                {metrics.totalActiveStudents}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {state.students.length} total records
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('batches')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Batches</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">{metrics.totalBatches}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {state.streams.length} streams • {state.standards.length} standards
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#17365D]">
              <Layers className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('teachers')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Teachers</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">{metrics.totalTeachers}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">Active faculty members</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('attendance')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Today's Attendance</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">
                {metrics.todaySessions.length > 0
                  ? formatPercent(metrics.todayAttPct)
                  : 'No sessions'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {metrics.todaySessions.length} session(s) on {formatDate(today)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('attendance')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Average Attendance</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">
                {formatPercent(metrics.averageAttendance)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Across active students
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('tests')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Tests Conducted</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">{metrics.testsConducted}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {metrics.upcomingTests.length} upcoming scheduled
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#17365D]">
              <ClipboardList className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('analytics')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Avg Academic Performance</p>
              <p className="mt-1 text-2xl font-bold text-[#172033]">
                {formatPercent(metrics.averageAcademic)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Weighted evaluated average
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <Award className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-sm" onClick={() => onNavigate('students')}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Students Requiring Attention</p>
              <p className="mt-1 text-2xl font-bold text-red-600">{metrics.attentionCount}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Attendance &lt;{state.settings.lowAttendanceThreshold}% or low marks
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trend (%)</CardTitle>
            <CardDescription>Daily session attendance rate across recent lecture dates</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.attendanceTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  name="Attendance %"
                  stroke="#17365D"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#2563EB' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Batch Academic Performance (%)</CardTitle>
            <CardDescription>Calculated weighted average per batch</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.batchChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="batch" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="academic" name="Academic Avg %" fill="#2563EB" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Operational Lists */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Low Attendance Alerts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Low-Attendance Alerts</CardTitle>
              <CardDescription>Below {state.settings.lowAttendanceThreshold}% threshold</CardDescription>
            </div>
            <Badge variant="danger">{metrics.lowAttendanceAlerts.length}</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {metrics.lowAttendanceAlerts.length === 0 ? (
              <p className="text-xs text-slate-500">All students meet the attendance threshold.</p>
            ) : (
              metrics.lowAttendanceAlerts.slice(0, 5).map((item) => {
                const batch = batchMap.get(item.student.batchId)
                return (
                  <div
                    key={item.student.id}
                    className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50/40 px-3 py-2 text-xs"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('students', { studentId: item.student.id })
                        }
                        className="font-semibold text-[#17365D] hover:underline cursor-pointer"
                      >
                        {item.student.fullName}
                      </button>
                      <div className="text-[11px] text-slate-500">
                        {batch?.code} • {item.attendance.attended}/{item.attendance.totalSessions} sessions
                      </div>
                    </div>
                    <Badge variant="danger">{formatPercent(item.attendance.percentage)}</Badge>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Today's Attendance & Upcoming Tests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Today & Upcoming Schedule</CardTitle>
              <CardDescription>Sessions today & upcoming tests</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('tests')}>
              Tests
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <p className="mb-1.5 font-semibold text-slate-500 uppercase text-[10px]">
                Today's Recorded Sessions ({metrics.todaySessions.length})
              </p>
              {metrics.todaySessions.length === 0 ? (
                <p className="text-slate-500">No attendance sessions recorded today yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {metrics.todaySessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-2.5 py-1.5"
                    >
                      <span className="font-medium text-[#172033]">
                        {batchMap.get(s.batchId)?.code} • {subjectMap.get(s.subjectId)?.code}
                      </span>
                      <Badge variant="success">Recorded</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-2.5">
              <p className="mb-1.5 font-semibold text-slate-500 uppercase text-[10px]">
                Upcoming Tests ({metrics.upcomingTests.length})
              </p>
              {metrics.upcomingTests.length === 0 ? (
                <p className="text-slate-500">No upcoming tests scheduled.</p>
              ) : (
                <div className="space-y-1.5">
                  {metrics.upcomingTests.slice(0, 4).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50/40 px-2.5 py-1.5"
                    >
                      <div>
                        <p className="font-medium text-[#172033]">{t.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {batchMap.get(t.batchId)?.code} • {subjectMap.get(t.subjectId)?.name}
                        </p>
                      </div>
                      <Badge variant="blue">{formatDate(t.testDate)}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Admissions & Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Admissions & Activity</CardTitle>
              <CardDescription>Latest enrollments and staff actions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('students')}>
              Directory
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <p className="font-semibold text-slate-500 uppercase text-[10px]">
                Recent Admissions
              </p>
              {metrics.recentAdmissions.slice(0, 3).map((stu) => {
                const batch = batchMap.get(stu.batchId)
                return (
                  <div
                    key={stu.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-2.5 py-1.5"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate('students', { studentId: stu.id })}
                        className="font-medium text-[#17365D] hover:underline cursor-pointer"
                      >
                        {stu.fullName}
                      </button>
                      <p className="text-[11px] text-slate-500">
                        {batch ? getBatchDisplayName(batch, state) : ''}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDate(stu.admissionDate)}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-slate-100 pt-2.5 space-y-1.5">
              <p className="font-semibold text-slate-500 uppercase text-[10px]">
                Recent Activity
              </p>
              {state.activityLogs.slice(0, 4).map((act) => (
                <div key={act.id} className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                  <p className="font-medium text-[#172033]">{act.title}</p>
                  <p className="text-[11px] text-slate-500">{act.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
