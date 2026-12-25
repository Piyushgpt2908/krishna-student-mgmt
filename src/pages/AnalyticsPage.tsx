import * as React from 'react'
import { BarChart3, TrendingDown, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { FieldLabel, SelectInput } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, formatPercent } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import {
  computeBatchAnalytics,
  computeStudentAnalytics,
  getBatchDisplayName,
} from '@/utils/analytics'

export function AnalyticsPage() {
  const { state } = useAppStore()
  const [selectedBatchId, setSelectedBatchId] = React.useState(state.batches[0]?.id ?? '')
  const [selectedStudentId, setSelectedStudentId] = React.useState(state.students[0]?.id ?? '')

  const selectedBatch = state.batches.find((b) => b.id === selectedBatchId) ?? null
  const selectedStudent = state.students.find((s) => s.id === selectedStudentId) ?? null

  const batchSummary = React.useMemo(
    () => (selectedBatch ? computeBatchAnalytics(selectedBatch, state) : null),
    [selectedBatch, state]
  )

  const batchStudentRows = React.useMemo(() => {
    if (!selectedBatch) return []
    return state.students
      .filter((s) => s.batchId === selectedBatch.id && s.status === 'Active')
      .map((s) => computeStudentAnalytics(s, state))
  }, [selectedBatch, state])

  const batchSubjectChart = React.useMemo(() => {
    if (!selectedBatch) return []
    const subjectTotals = new Map<string, { code: string; name: string; sum: number; max: number }>()
    const subMap = new Map(state.subjects.map((s) => [s.id, s]))

    for (const row of batchStudentRows) {
      for (const sp of row.subjectPerformance) {
        if (sp.totalMax <= 0) continue
        const sub = subMap.get(sp.subjectId)
        const existing = subjectTotals.get(sp.subjectId) ?? {
          code: sub?.code ?? sp.subjectCode,
          name: sub?.name ?? sp.subjectName,
          sum: 0,
          max: 0,
        }
        existing.sum += sp.totalScored
        existing.max += sp.totalMax
        subjectTotals.set(sp.subjectId, existing)
      }
    }

    return Array.from(subjectTotals.values()).map((v) => ({
      subject: v.code,
      name: v.name,
      average: Number(((v.sum / v.max) * 100).toFixed(1)),
    }))
  }, [selectedBatch, batchStudentRows, state.subjects])

  const studentAnalytics = React.useMemo(
    () => (selectedStudent ? computeStudentAnalytics(selectedStudent, state) : null),
    [selectedStudent, state]
  )

  const studentTrendData =
    studentAnalytics?.testHistory
      .filter((t) => t.percentage !== null)
      .map((t) => ({
        test: `${t.subjectCode} (${t.test.testDate.slice(5)})`,
        percentage: Number((t.percentage ?? 0).toFixed(1)),
      })) ?? []

  const studentSubjectData =
    studentAnalytics?.subjectPerformance
      .filter((s) => s.averagePercent !== null)
      .map((s) => ({
        subject: s.subjectCode,
        average: Number((s.averagePercent ?? 0).toFixed(1)),
      })) ?? []

  const allBatchesComparison = React.useMemo(
    () =>
      state.batches.map((b) => {
        const ba = computeBatchAnalytics(b, state)
        return {
          batch: b.code,
          attendance: Number((ba.averageAttendancePercent ?? 0).toFixed(1)),
          academic: Number((ba.averageAcademicPercent ?? 0).toFixed(1)),
        }
      }),
    [state]
  )

  return (
    <div className="space-y-5">
      <Tabs defaultValue="batch">
        <TabsList>
          <TabsTrigger value="batch">Batch-Level Analytics</TabsTrigger>
          <TabsTrigger value="student">Student-Level Analytics</TabsTrigger>
        </TabsList>

        {/* Batch Analytics */}
        <TabsContent value="batch" className="space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:w-80">
                <FieldLabel>Select Batch</FieldLabel>
                <SelectInput
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                >
                  {state.batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {getBatchDisplayName(b, state)} ({b.code})
                    </option>
                  ))}
                </SelectInput>
              </div>
              {batchSummary && (
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="navy">Active Students: {batchSummary.activeStudents}</Badge>
                  <Badge variant="blue">
                    Avg Attendance: {formatPercent(batchSummary.averageAttendancePercent)}
                  </Badge>
                  <Badge variant="success">
                    Avg Score: {formatPercent(batchSummary.averageAcademicPercent)}
                  </Badge>
                  <Badge variant={batchSummary.studentsRequiringAttention > 0 ? 'danger' : 'default'}>
                    Attention Needed: {batchSummary.studentsRequiringAttention}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Subject-wise Performance (Selected Batch)</CardTitle>
                <CardDescription>
                  Weighted average percentage calculated from evaluated test marks
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {batchSubjectChart.length === 0 ? (
                  <EmptyState
                    icon={<BarChart3 className="h-5 w-5" />}
                    title="No evaluated marks in batch"
                    description="Enter marks in Tests & Marks to view subject performance."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={batchSubjectChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                      <Tooltip />
                      <Bar dataKey="average" name="Weighted Avg %" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Institute-wide Batch Comparison</CardTitle>
                <CardDescription>
                  Average attendance % vs academic weighted average % across batches
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={allBatchesComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="batch" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="attendance" name="Attendance %" fill="#17365D" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="academic" name="Academic %" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Batch Student Breakdown</CardTitle>
              <CardDescription>Computed directly from stored attendance and test records</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Attendance %</th>
                      <th className="px-4 py-3">Weighted Avg %</th>
                      <th className="px-4 py-3">Evaluated Tests</th>
                      <th className="px-4 py-3">Recent Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {batchStudentRows.map((row) => (
                      <tr key={row.student.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-[#172033]">{row.student.fullName}</div>
                          <div className="text-[11px] text-slate-400">{row.student.studentCode}</div>
                        </td>
                        <td className="px-4 py-2.5 text-xs font-semibold">
                          {formatPercent(row.attendance.percentage)}
                        </td>
                        <td className="px-4 py-2.5 text-xs font-semibold">
                          {formatPercent(row.weightedAveragePercent)}
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          {row.evaluatedTestsCount} (Pass: {row.passedTestsCount}, Fail:{' '}
                          {row.failedTestsCount})
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          {row.trendDelta === null ? (
                            <span className="text-slate-400">Insufficient tests</span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                row.trendDelta >= 0 ? 'text-emerald-700' : 'text-red-600'
                              }`}
                            >
                              {row.trendDelta >= 0 ? (
                                <TrendingUp className="h-3.5 w-3.5" />
                              ) : (
                                <TrendingDown className="h-3.5 w-3.5" />
                              )}
                              {row.trendDelta >= 0 ? '+' : ''}
                              {row.trendDelta.toFixed(1)}%
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Student Analytics */}
        <TabsContent value="student" className="space-y-5">
          <Card>
            <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:w-80">
                <FieldLabel>Select Student</FieldLabel>
                <SelectInput
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                >
                  {state.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.studentCode} — {s.fullName}
                    </option>
                  ))}
                </SelectInput>
              </div>
              {studentAnalytics && (
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="navy">
                    Weighted Avg: {formatPercent(studentAnalytics.weightedAveragePercent)}
                  </Badge>
                  <Badge variant="blue">
                    Attendance: {formatPercent(studentAnalytics.attendance.percentage)}
                  </Badge>
                  <Badge variant="success">
                    Passed: {studentAnalytics.passedTestsCount} /{' '}
                    {studentAnalytics.evaluatedTestsCount}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {studentAnalytics && (
            <>
              <div className="grid gap-5 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Test-wise Marks Trend (%)</CardTitle>
                    <CardDescription>Improvement and decline across chronological tests</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    {studentTrendData.length === 0 ? (
                      <EmptyState
                        icon={<BarChart3 className="h-5 w-5" />}
                        title="No evaluated tests"
                        description="Evaluated test scores will plot here."
                      />
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={studentTrendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="test" tick={{ fontSize: 11, fill: '#64748B' }} />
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
                    <CardTitle>Subject-wise Performance (%)</CardTitle>
                    <CardDescription>Enrolled subjects only</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    {studentSubjectData.length === 0 ? (
                      <EmptyState
                        icon={<BarChart3 className="h-5 w-5" />}
                        title="No subject scores yet"
                        description="Subject averages appear once tests are evaluated."
                      />
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={studentSubjectData}>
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
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Academic Activity</CardTitle>
                  <CardDescription>Recorded tests and evaluations for this student</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {studentAnalytics.testHistory.length === 0 ? (
                    <div className="p-5 text-xs text-slate-500">No test records yet.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-y border-slate-200 bg-slate-50 text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5">Date</th>
                            <th className="px-4 py-2.5">Test</th>
                            <th className="px-4 py-2.5">Subject</th>
                            <th className="px-4 py-2.5">Marks</th>
                            <th className="px-4 py-2.5">Result</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {studentAnalytics.testHistory.slice().reverse().map((item) => (
                            <tr key={item.test.id}>
                              <td className="px-4 py-2.5">{formatDate(item.test.testDate)}</td>
                              <td className="px-4 py-2.5 font-medium text-[#172033]">
                                {item.test.name}
                              </td>
                              <td className="px-4 py-2.5">{item.subjectName}</td>
                              <td className="px-4 py-2.5">
                                {item.mark.status === 'Evaluated'
                                  ? `${item.mark.marksObtained}/${item.test.maxMarks} (${formatPercent(item.percentage)})`
                                  : item.mark.status}
                              </td>
                              <td className="px-4 py-2.5">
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
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
