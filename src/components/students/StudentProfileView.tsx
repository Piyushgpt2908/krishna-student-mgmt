import * as React from 'react'
import {
  ArrowLeft,
  CalendarCheck,
  Edit2,
  FileText,
  Mail,
  MapPin,
  Phone,
  TrendingDown,
  TrendingUp,
  User,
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
import { EmptyState } from '@/components/ui/empty-state'
import { SelectInput } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/toast'
import { formatDate, formatPercent } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { NavSection, Student, StudentStatus } from '@/types/domain'
import { computeStudentAnalytics, getBatchDisplayName } from '@/utils/analytics'

interface StudentProfileViewProps {
  student: Student
  onBack: () => void
  onEdit: (student: Student) => void
  onNavigate: (
    section: NavSection,
    context?: { studentId?: string; testId?: string; reportType?: 'test' | 'monthly' }
  ) => void
}

const STATUS_BADGE_MAP: Record<StudentStatus, 'success' | 'warning' | 'default' | 'blue' | 'danger'> = {
  Active: 'success',
  'On Hold': 'warning',
  Inactive: 'default',
  Completed: 'blue',
  Dropped: 'danger',
}

export function StudentProfileView({
  student,
  onBack,
  onEdit,
  onNavigate,
}: StudentProfileViewProps) {
  const { state, updateStudentStatus } = useAppStore()
  const { toast } = useToast()
  const [selectedMonth, setSelectedMonth] = React.useState('2026-11')

  const analytics = React.useMemo(() => computeStudentAnalytics(student, state), [student, state])

  const monthRange = React.useMemo(() => {
    if (!selectedMonth) return undefined
    return {
      dateFrom: `${selectedMonth}-01`,
      dateTo: `${selectedMonth}-31`,
    }
  }, [selectedMonth])

  const monthlyAnalytics = React.useMemo(
    () => computeStudentAnalytics(student, state, monthRange),
    [student, state, monthRange]
  )

  const batch = state.batches.find((b) => b.id === student.batchId)
  const batchConfig = state.batchSubjectConfigs.find((c) => c.batchId === student.batchId)
  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]))

  // Session-by-session attendance rows for this student
  const studentAttendanceRows = React.useMemo(() => {
    const sesMap = new Map(state.attendanceSessions.map((s) => [s.id, s]))
    return state.attendanceRecords
      .filter((r) => r.studentId === student.id)
      .map((r) => {
        const ses = sesMap.get(r.sessionId)
        if (!ses || !student.enrolledSubjectIds.includes(ses.subjectId)) return null
        const sub = subjectMap.get(ses.subjectId)
        return {
          id: r.id,
          date: ses.date,
          subjectName: sub?.name ?? ses.subjectId,
          subjectCode: sub?.code ?? '',
          topic: ses.topic || '—',
          status: r.status,
          correctedBy: r.correctedBy,
        }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [state.attendanceRecords, state.attendanceSessions, student, subjectMap])

  const chartTestData = analytics.testHistory
    .filter((t) => t.percentage !== null)
    .map((t) => ({
      name: `${t.subjectCode} (${t.test.testDate.slice(5)})`,
      fullTest: t.test.name,
      percentage: Number((t.percentage ?? 0).toFixed(1)),
    }))

  const chartSubjectData = analytics.subjectPerformance
    .filter((s) => s.averagePercent !== null)
    .map((s) => ({
      subject: s.subjectCode,
      fullName: s.subjectName,
      average: Number((s.averagePercent ?? 0).toFixed(1)),
    }))

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="icon" onClick={onBack} title="Back to directory">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-[#172033]">{student.fullName}</h2>
              <Badge variant="navy">{student.studentCode}</Badge>
              <Badge variant={STATUS_BADGE_MAP[student.status]}>{student.status}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {batch ? getBatchDisplayName(batch, state) : 'Unassigned Batch'} • Admitted{' '}
              {formatDate(student.admissionDate)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SelectInput
            className="w-36"
            value={student.status}
            onChange={(e) => {
              const next = e.target.value as StudentStatus
              updateStudentStatus(student.id, next)
              toast({
                variant: 'info',
                title: 'Status updated',
                description: `${student.fullName} is now ${next}.`,
              })
            }}
          >
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Inactive">Inactive</option>
            <option value="Completed">Completed</option>
            <option value="Dropped">Dropped</option>
          </SelectInput>
          <Button variant="outline" size="sm" onClick={() => onEdit(student)}>
            <Edit2 className="h-3.5 w-3.5" /> Edit Profile
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              onNavigate('reports', { studentId: student.id, reportType: 'monthly' })
            }
          >
            <FileText className="h-3.5 w-3.5" /> Generate Report
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Overall Attendance</p>
            <p className="mt-1 text-2xl font-bold text-[#172033]">
              {formatPercent(analytics.attendance.percentage)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {analytics.attendance.attended} attended / {analytics.attendance.totalSessions} sessions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Weighted Academic Avg</p>
            <p className="mt-1 text-2xl font-bold text-[#172033]">
              {formatPercent(analytics.weightedAveragePercent)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Across {analytics.evaluatedTestsCount} evaluated test(s)
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Enrolled Subjects</p>
            <p className="mt-1 text-2xl font-bold text-[#172033]">
              {student.enrolledSubjectIds.length}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {student.compulsorySubjectIds.length} compulsory •{' '}
              {student.enrolledSubjectIds.length - student.compulsorySubjectIds.length} optional
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-slate-500">Recent Score Trend</p>
            <div className="mt-1 flex items-center gap-1.5">
              <p className="text-2xl font-bold text-[#172033]">
                {analytics.trendDelta === null
                  ? '—'
                  : `${analytics.trendDelta >= 0 ? '+' : ''}${analytics.trendDelta.toFixed(1)}%`}
              </p>
              {analytics.trendDirection === 'up' && (
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              )}
              {analytics.trendDirection === 'down' && (
                <TrendingDown className="h-5 w-5 text-red-600" />
              )}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Latest vs prior evaluated test
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 6 Profile Tabs */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="subjects">Subject Enrollments</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="tests">Test Results</TabsTrigger>
          <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* 1. Overview */}
        <TabsContent value="overview" className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Student & Guardian Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-slate-700">
                <User className="h-4 w-4 text-slate-400" />
                <span>
                  DOB: <strong>{formatDate(student.dob)}</strong> ({student.gender})
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>
                  Student: <strong>{student.studentPhone || '—'}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{student.email || '—'}</span>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span>{student.address || '—'}</span>
              </div>
              <div className="mt-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-[#17365D]">Parent / Guardian</p>
                <p className="mt-1 text-sm font-medium text-[#172033]">{student.parentName}</p>
                <p className="text-xs text-slate-600">Verified WhatsApp: {student.parentPhone}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Selected Subjects & Recent Test Results</CardTitle>
              <CardDescription>Snapshot of active enrollments and latest evaluations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {student.enrolledSubjectIds.map((id) => {
                  const sub = subjectMap.get(id)
                  const isComp = student.compulsorySubjectIds.includes(id)
                  return (
                    <Badge key={id} variant={isComp ? 'navy' : 'blue'}>
                      {sub?.name ?? id} ({isComp ? 'Compulsory' : 'Optional'})
                    </Badge>
                  )
                })}
              </div>

              {analytics.testHistory.length === 0 ? (
                <EmptyState
                  icon={<FileText className="h-5 w-5" />}
                  title="No tests evaluated yet"
                  description="Marks entered in Tests & Marks for this student's enrolled subjects will appear here."
                />
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Test</th>
                        <th className="px-3 py-2">Subject</th>
                        <th className="px-3 py-2">Score</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analytics.testHistory.slice(-5).reverse().map((item) => (
                        <tr key={item.test.id}>
                          <td className="px-3 py-2 font-medium text-[#172033]">
                            {item.test.name}
                            <div className="text-[11px] text-slate-400">
                              {formatDate(item.test.testDate)}
                            </div>
                          </td>
                          <td className="px-3 py-2">{item.subjectName}</td>
                          <td className="px-3 py-2 font-medium">
                            {item.mark.status === 'Evaluated'
                              ? `${item.mark.marksObtained} / ${item.test.maxMarks} (${formatPercent(item.percentage)})`
                              : item.mark.status}
                          </td>
                          <td className="px-3 py-2">
                            <Badge
                              variant={
                                item.resultStatus === 'Pass'
                                  ? 'success'
                                  : item.resultStatus === 'Fail'
                                  ? 'danger'
                                  : 'default'
                              }
                            >
                              {item.resultStatus}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. Subject Enrollments */}
        <TabsContent value="subjects">
          <Card>
            <CardHeader>
              <CardTitle>Enrolled Subjects</CardTitle>
              <CardDescription>
                Attendance and test eligibility are strictly scoped to these subjects.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                  Compulsory Subjects
                </h4>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {student.compulsorySubjectIds.map((id) => {
                    const sub = subjectMap.get(id)
                    return (
                      <div
                        key={id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#17365D]">{sub?.name ?? id}</span>
                          <Badge variant="navy">{sub?.code}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{sub?.description || 'Compulsory curriculum'}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                  Selected Optional Subjects
                </h4>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {batchConfig?.optionalGroups.map((grp) => {
                    const picked = student.optionalSelections[grp.id] ?? []
                    return (
                      <div key={grp.id} className="rounded-lg border border-slate-200 p-3">
                        <p className="text-xs font-medium text-slate-500">{grp.name}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {picked.length === 0 ? (
                            <span className="text-xs text-amber-600">None selected</span>
                          ) : (
                            picked.map((id) => {
                              const sub = subjectMap.get(id)
                              return (
                                <Badge key={id} variant="blue">
                                  {sub?.name ?? id} ({sub?.code})
                                </Badge>
                              )
                            })
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. Attendance */}
        <TabsContent value="attendance" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Monthly Summary</CardTitle>
                  <CardDescription>Formula: (Present + Late) / Completed × 100</CardDescription>
                </div>
                <SelectInput
                  className="w-36"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  <option value="">All Months</option>
                  <option value="2026-12">Dec 2026</option>
                  <option value="2026-11">Nov 2026</option>
                  <option value="2026-10">Oct 2026</option>
                </SelectInput>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-xl bg-[#17365D] p-4 text-white">
                  <p className="text-xs text-slate-200">
                    {selectedMonth ? `Attendance (${selectedMonth})` : 'Cumulative Attendance'}
                  </p>
                  <p className="mt-1 text-3xl font-bold">
                    {formatPercent(monthlyAnalytics.attendance.percentage)}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    Present: {monthlyAnalytics.attendance.present} • Late:{' '}
                    {monthlyAnalytics.attendance.late} • Absent:{' '}
                    {monthlyAnalytics.attendance.absent} • Leave:{' '}
                    {monthlyAnalytics.attendance.leave}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-500">Subject-wise Cumulative</p>
                  {analytics.subjectAttendance.map((sa) => (
                    <div
                      key={sa.subjectId}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#172033]">{sa.subjectName}</span>
                      <span className="font-semibold text-[#17365D]">
                        {formatPercent(sa.percentage)} ({sa.attended}/{sa.totalSessions})
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Session History</CardTitle>
                <CardDescription>Recorded sessions for enrolled subjects</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {studentAttendanceRows.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      icon={<CalendarCheck className="h-5 w-5" />}
                      title="No attendance sessions recorded"
                      description="Sessions marked in the Attendance module will appear here."
                    />
                  </div>
                ) : (
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 border-y border-slate-200 bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Date</th>
                          <th className="px-4 py-2.5">Subject</th>
                          <th className="px-4 py-2.5">Topic</th>
                          <th className="px-4 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {studentAttendanceRows.map((row) => (
                          <tr key={row.id}>
                            <td className="px-4 py-2.5 whitespace-nowrap">{formatDate(row.date)}</td>
                            <td className="px-4 py-2.5 font-medium text-[#172033]">
                              {row.subjectName}
                            </td>
                            <td className="px-4 py-2.5 text-slate-500">{row.topic}</td>
                            <td className="px-4 py-2.5">
                              <Badge
                                variant={
                                  row.status === 'Present'
                                    ? 'success'
                                    : row.status === 'Late'
                                    ? 'warning'
                                    : row.status === 'Leave'
                                    ? 'blue'
                                    : 'danger'
                                }
                              >
                                {row.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 4. Test Results */}
        <TabsContent value="tests">
          <Card>
            <CardHeader>
              <CardTitle>All Test Results</CardTitle>
              <CardDescription>
                Showing tests conducted for {student.fullName}'s enrolled subjects
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {analytics.testHistory.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={<FileText className="h-5 w-5" />}
                    title="No test marks recorded"
                    description="Create a test and enter marks in Tests & Marks."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Test Name</th>
                        <th className="px-4 py-3">Subject</th>
                        <th className="px-4 py-3">Marks</th>
                        <th className="px-4 py-3">Percentage</th>
                        <th className="px-4 py-3">Result</th>
                        <th className="px-4 py-3">Remarks</th>
                        <th className="px-4 py-3 text-right">Report</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analytics.testHistory.map((item) => (
                        <tr key={item.test.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 text-xs whitespace-nowrap">
                            {formatDate(item.test.testDate)}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#172033]">
                            {item.test.name}
                            <div className="text-[11px] text-slate-400">{item.test.testType}</div>
                          </td>
                          <td className="px-4 py-3 text-xs">{item.subjectName}</td>
                          <td className="px-4 py-3 font-medium">
                            {item.mark.status === 'Evaluated'
                              ? `${item.mark.marksObtained} / ${item.test.maxMarks}`
                              : item.mark.status}
                          </td>
                          <td className="px-4 py-3">{formatPercent(item.percentage)}</td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                item.resultStatus === 'Pass'
                                  ? 'success'
                                  : item.resultStatus === 'Fail'
                                  ? 'danger'
                                  : 'default'
                              }
                            >
                              {item.resultStatus}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {item.mark.remarks || '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                onNavigate('reports', {
                                  studentId: student.id,
                                  testId: item.test.id,
                                  reportType: 'test',
                                })
                              }
                            >
                              PDF
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 5. Performance Analytics */}
        <TabsContent value="analytics" className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Test-wise Score Trend (%)</CardTitle>
              <CardDescription>Chronological progression across evaluated tests</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              {chartTestData.length === 0 ? (
                <EmptyState
                  icon={<TrendingUp className="h-5 w-5" />}
                  title="Insufficient test data"
                  description="At least one evaluated test is required to plot score progression."
                />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartTestData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="percentage"
                      name="Score %"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#17365D' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subject-wise Average (%)</CardTitle>
              <CardDescription>Weighted average across evaluated tests per subject</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              {chartSubjectData.length === 0 ? (
                <EmptyState
                  icon={<TrendingUp className="h-5 w-5" />}
                  title="No subject averages yet"
                  description="Evaluated marks per subject will appear here."
                />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartSubjectData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="average" name="Avg %" fill="#17365D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 6. Reports */}
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Student Reports & Parent Sharing</CardTitle>
              <CardDescription>
                Generate branded A4 PDF reports and share summary via WhatsApp to{' '}
                <strong>{student.parentPhone}</strong>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() =>
                  onNavigate('reports', { studentId: student.id, reportType: 'monthly' })
                }
              >
                <FileText className="h-4 w-4" /> Open Monthly / Custom Period Report
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  onNavigate('reports', { studentId: student.id, reportType: 'test' })
                }
              >
                <FileText className="h-4 w-4" /> Open Individual Test Report
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
