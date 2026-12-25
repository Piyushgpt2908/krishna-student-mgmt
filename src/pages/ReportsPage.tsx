import * as React from 'react'
import {
  Download,
  ExternalLink,
  FileText,
  Info,
  MessageCircle,
  Printer,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { FieldLabel, Input, SelectInput, Textarea } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import {
  formatDate,
  formatPercent,
  getTodayISO,
  sanitizePhoneForWhatsApp,
} from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import { computeStudentAnalytics, getBatchDisplayName } from '@/utils/analytics'
import { downloadIndividualTestPdf, downloadMonthlyPeriodPdf } from '@/utils/pdfGenerator'

interface ReportsPageProps {
  initialStudentId?: string
  initialTestId?: string
  initialReportType?: 'test' | 'monthly'
}

export function ReportsPage({
  initialStudentId,
  initialTestId,
  initialReportType,
}: ReportsPageProps) {
  const { state, logActivity } = useAppStore()
  const { toast } = useToast()

  const [reportType, setReportType] = React.useState<'monthly' | 'test'>(
    initialReportType ?? 'monthly'
  )
  const [studentId, setStudentId] = React.useState(
    initialStudentId && state.students.some((s) => s.id === initialStudentId)
      ? initialStudentId
      : state.students[0]?.id ?? ''
  )
  const [selectedTestId, setSelectedTestId] = React.useState(initialTestId ?? '')
  const [dateFrom, setDateFrom] = React.useState('2026-10-01')
  const [dateTo, setDateTo] = React.useState(getTodayISO())
  const [observations, setObservations] = React.useState(
    'Consistent participation in class lectures. Continue regular weekly practice and revision.'
  )
  const [lastDownloadedFile, setLastDownloadedFile] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (initialStudentId && state.students.some((s) => s.id === initialStudentId)) {
      setStudentId(initialStudentId)
    }
    if (initialReportType) setReportType(initialReportType)
    if (initialTestId) setSelectedTestId(initialTestId)
  }, [initialStudentId, initialTestId, initialReportType, state.students])

  const student = state.students.find((s) => s.id === studentId) ?? null
  const batch = student ? state.batches.find((b) => b.id === student.batchId) : null

  const fullAnalytics = React.useMemo(
    () => (student ? computeStudentAnalytics(student, state) : null),
    [student, state]
  )

  const periodAnalytics = React.useMemo(
    () =>
      student
        ? computeStudentAnalytics(student, state, {
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
          })
        : null,
    [student, state, dateFrom, dateTo]
  )

  // Ensure selectedTestId belongs to student's test history
  React.useEffect(() => {
    if (!fullAnalytics) return
    if (
      fullAnalytics.testHistory.length > 0 &&
      !fullAnalytics.testHistory.some((t) => t.test.id === selectedTestId)
    ) {
      setSelectedTestId(fullAnalytics.testHistory[fullAnalytics.testHistory.length - 1].test.id)
    }
  }, [fullAnalytics, selectedTestId])

  const selectedTestDetail =
    fullAnalytics?.testHistory.find((t) => t.test.id === selectedTestId) ?? null

  const handleDownloadPdf = () => {
    if (!student) return
    if (reportType === 'test') {
      if (!selectedTestDetail) {
        toast({
          variant: 'error',
          title: 'No test selected',
          description: 'Select an evaluated test for this student first.',
        })
        return
      }
      const fileName = downloadIndividualTestPdf(student, selectedTestDetail, state)
      setLastDownloadedFile(fileName)
      logActivity(
        'report',
        'Test Report PDF Downloaded',
        `Generated ${fileName} for ${student.fullName}.`
      )
      toast({
        variant: 'success',
        title: 'A4 PDF Downloaded',
        description: `Saved ${fileName}. You can now attach it when sharing via WhatsApp.`,
      })
    } else {
      const fileName = downloadMonthlyPeriodPdf(student, state, {
        dateFrom,
        dateTo,
        observations,
      })
      setLastDownloadedFile(fileName)
      logActivity(
        'report',
        'Period Report PDF Downloaded',
        `Generated ${fileName} for ${student.fullName}.`
      )
      toast({
        variant: 'success',
        title: 'A4 PDF Downloaded',
        description: `Saved ${fileName}. You can now attach it when sharing via WhatsApp.`,
      })
    }
  }

  const handleShareWhatsApp = () => {
    if (!student) return
    const phoneDigits = sanitizePhoneForWhatsApp(student.parentPhone)
    if (phoneDigits.length < 10) {
      toast({
        variant: 'error',
        title: 'Invalid parent phone',
        description: 'Update the verified guardian phone number in the student profile first.',
      })
      return
    }

    let message = ''
    if (reportType === 'test' && selectedTestDetail) {
      const scoreText =
        selectedTestDetail.mark.status === 'Evaluated'
          ? `${selectedTestDetail.mark.marksObtained}/${selectedTestDetail.test.maxMarks} (${formatPercent(selectedTestDetail.percentage)})`
          : selectedTestDetail.mark.status
      message = [
        `Namaste ${student.parentName},`,
        `Greetings from *${state.settings.instituteName}, ${state.settings.branchName}* (Demo).`,
        '',
        `*Individual Test Report — ${student.fullName} (${student.studentCode})*`,
        `• Test: ${selectedTestDetail.test.name}`,
        `• Subject: ${selectedTestDetail.subjectName}`,
        `• Date: ${formatDate(selectedTestDetail.test.testDate)}`,
        `• Score: ${scoreText}`,
        `• Result: ${selectedTestDetail.resultStatus}`,
        selectedTestDetail.mark.remarks ? `• Remarks: ${selectedTestDetail.mark.remarks}` : '',
        '',
        'Please find the detailed A4 PDF report attached to this message.',
      ]
        .filter(Boolean)
        .join('\n')
    } else if (periodAnalytics) {
      message = [
        `Namaste ${student.parentName},`,
        `Greetings from *${state.settings.instituteName}, ${state.settings.branchName}* (Demo).`,
        '',
        `*Student Progress Report — ${student.fullName} (${student.studentCode})*`,
        `• Period: ${formatDate(dateFrom)} to ${formatDate(dateTo)}`,
        `• Overall Attendance: ${formatPercent(periodAnalytics.attendance.percentage)} (${periodAnalytics.attendance.attended}/${periodAnalytics.attendance.totalSessions} sessions)`,
        `• Weighted Academic Average: ${formatPercent(periodAnalytics.weightedAveragePercent)}`,
        `• Teacher Observation: ${observations}`,
        '',
        'Please find the detailed A4 PDF report attached to this message.',
      ].join('\n')
    }

    const url = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    logActivity(
      'report',
      'WhatsApp Report Workflow Opened',
      `Opened prefilled WhatsApp message to ${student.parentName} (${student.parentPhone}).`
    )
    toast({
      variant: 'info',
      title: 'WhatsApp opened',
      description: 'Please manually attach the downloaded PDF file in WhatsApp before sending.',
    })
  }

  const chartData =
    periodAnalytics?.subjectPerformance
      .filter((s) => s.averagePercent !== null)
      .map((s) => ({
        subject: s.subjectCode,
        average: Number((s.averagePercent ?? 0).toFixed(1)),
      })) ?? []

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Configuration Panel */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Report Builder</CardTitle>
            <CardDescription>
              Preview A4 report layout before downloading PDF or sharing on WhatsApp
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <FieldLabel>Report Type</FieldLabel>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setReportType('monthly')}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    reportType === 'monthly'
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Monthly / Period
                </button>
                <button
                  type="button"
                  onClick={() => setReportType('test')}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    reportType === 'test'
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Individual Test
                </button>
              </div>
            </div>

            <div>
              <FieldLabel required>Select Student</FieldLabel>
              <SelectInput value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.studentCode} — {s.fullName}
                  </option>
                ))}
              </SelectInput>
            </div>

            {reportType === 'test' ? (
              <div>
                <FieldLabel required>Select Test</FieldLabel>
                <SelectInput
                  value={selectedTestId}
                  onChange={(e) => setSelectedTestId(e.target.value)}
                >
                  {!fullAnalytics || fullAnalytics.testHistory.length === 0 ? (
                    <option value="">No recorded tests for this student</option>
                  ) : (
                    fullAnalytics.testHistory.map((item) => (
                      <option key={item.test.id} value={item.test.id}>
                        {item.subjectCode} • {item.test.name} ({formatDate(item.test.testDate)})
                      </option>
                    ))
                  )}
                </SelectInput>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <FieldLabel>From Date</FieldLabel>
                    <Input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel>To Date</FieldLabel>
                    <Input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <FieldLabel>Teacher Observations</FieldLabel>
                  <Textarea
                    rows={3}
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <Button
                variant="primary"
                className="w-full"
                onClick={handleDownloadPdf}
                disabled={!student || (reportType === 'test' && !selectedTestDetail)}
              >
                <Download className="h-4 w-4" /> Download A4 PDF
              </Button>
              <Button
                variant="success"
                className="w-full"
                onClick={handleShareWhatsApp}
                disabled={!student || (reportType === 'test' && !selectedTestDetail)}
              >
                <MessageCircle className="h-4 w-4" /> Share via WhatsApp
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Honest WhatsApp workflow note */}
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <p className="font-semibold text-[#17365D]">
                    WhatsApp Sharing Workflow
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    Clicking <strong>Share via WhatsApp</strong> opens WhatsApp with a prefilled
                    summary addressed to{' '}
                    <strong>{student?.parentPhone || 'guardian'}</strong>.{' '}
                    <strong>
                      Staff must manually attach the downloaded A4 PDF file in WhatsApp before
                      sending
                    </strong>{' '}
                    (browser click-to-chat links cannot attach local files automatically).
                  </p>
                  {lastDownloadedFile && (
                    <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
                      Last downloaded: {lastDownloadedFile}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live A4 Sheet Preview */}
        <div className="lg:col-span-8">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Printer className="h-4 w-4 text-[#17365D]" />
              <span>A4 Document Preview (Exact Stored Data)</span>
            </div>
            <Badge variant="navy">A4 Portrait • 210 × 297 mm</Badge>
          </div>

          {!student ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No student selected"
              description="Select a student to preview their report."
            />
          ) : (
            <div className="mx-auto max-w-[780px] overflow-hidden rounded-xl border border-slate-300 bg-white shadow-md">
              {/* Institute Branding Header */}
              <div className="bg-[#17365D] px-6 py-5 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold tracking-wide uppercase">
                      {state.settings.instituteName}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-200">
                      {state.settings.branchName} • {state.settings.address}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      {state.settings.phone} • {state.settings.email}
                    </p>
                  </div>
                  <span className="rounded bg-[#2563EB] px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase">
                    DEMO
                  </span>
                </div>
              </div>

              <div className="border-b border-slate-200 bg-slate-50 px-6 py-2.5 flex items-center justify-between">
                <span className="text-xs font-bold tracking-wide text-[#17365D]">
                  {reportType === 'test'
                    ? 'INDIVIDUAL TEST PERFORMANCE REPORT'
                    : 'STUDENT PROGRESS & PERIOD REPORT'}
                </span>
                <span className="text-[11px] text-slate-500">
                  Generated: {formatDate(getTodayISO())}
                </span>
              </div>

              <div className="space-y-5 p-6 text-xs text-[#172033]">
                {/* Student Info Block */}
                <div className="grid gap-2 rounded-lg border border-slate-200 p-4 sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Student Name:</span>{' '}
                    <strong>{student.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Student ID:</span>{' '}
                    <strong>{student.studentCode}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Batch:</span>{' '}
                    <strong>{batch ? getBatchDisplayName(batch, state) : '—'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Guardian:</span>{' '}
                    <strong>
                      {student.parentName} ({student.parentPhone})
                    </strong>
                  </div>
                </div>

                {reportType === 'test' ? (
                  !selectedTestDetail ? (
                    <EmptyState
                      icon={<FileText className="h-5 w-5" />}
                      title="No test marks available"
                      description="This student does not have recorded test marks yet."
                    />
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-lg border border-slate-200 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#17365D]">
                              {selectedTestDetail.test.name}
                            </p>
                            <p className="text-slate-500">
                              {selectedTestDetail.subjectName} ({selectedTestDetail.subjectCode}) •{' '}
                              {selectedTestDetail.test.testType} •{' '}
                              {formatDate(selectedTestDetail.test.testDate)}
                            </p>
                          </div>
                          <Badge
                            variant={
                              selectedTestDetail.resultStatus === 'Pass'
                                ? 'success'
                                : selectedTestDetail.resultStatus === 'Fail'
                                ? 'danger'
                                : 'default'
                            }
                          >
                            {selectedTestDetail.resultStatus}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                            <p className="text-[11px] text-slate-500">Marks Obtained</p>
                            <p className="mt-1 text-lg font-bold text-[#17365D]">
                              {selectedTestDetail.mark.status === 'Evaluated'
                                ? selectedTestDetail.mark.marksObtained
                                : selectedTestDetail.mark.status}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                            <p className="text-[11px] text-slate-500">Maximum Marks</p>
                            <p className="mt-1 text-lg font-bold text-[#17365D]">
                              {selectedTestDetail.test.maxMarks}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                            <p className="text-[11px] text-slate-500">Percentage</p>
                            <p className="mt-1 text-lg font-bold text-[#17365D]">
                              {formatPercent(selectedTestDetail.percentage)}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                            <p className="text-[11px] text-slate-500">Passing Marks</p>
                            <p className="mt-1 text-lg font-bold text-[#17365D]">
                              {selectedTestDetail.test.passingMarks}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg border border-slate-200 p-4">
                        <p className="font-semibold text-[#17365D]">Teacher Remarks</p>
                        <p className="mt-1 text-slate-700">
                          {selectedTestDetail.mark.remarks || 'No remarks recorded.'}
                        </p>
                      </div>
                    </div>
                  )
                ) : (
                  periodAnalytics && (
                    <div className="space-y-5">
                      {/* Period & Summary */}
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="text-slate-500">Reporting Period</p>
                          <p className="mt-1 font-semibold">
                            {formatDate(dateFrom)} – {formatDate(dateTo)}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="text-slate-500">Overall Attendance</p>
                          <p className="mt-1 text-base font-bold text-[#17365D]">
                            {formatPercent(periodAnalytics.attendance.percentage)} (
                            {periodAnalytics.attendance.attended}/
                            {periodAnalytics.attendance.totalSessions})
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="text-slate-500">Weighted Average</p>
                          <p className="mt-1 text-base font-bold text-[#17365D]">
                            {formatPercent(periodAnalytics.weightedAveragePercent)}
                          </p>
                        </div>
                      </div>

                      {/* Subject-wise Attendance */}
                      <div>
                        <p className="mb-2 font-semibold text-[#17365D]">
                          1. Subject-wise Attendance (Enrolled Subjects Only)
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-500">
                              <tr>
                                <th className="px-3 py-2">Subject</th>
                                <th className="px-3 py-2">Completed</th>
                                <th className="px-3 py-2">Present</th>
                                <th className="px-3 py-2">Late</th>
                                <th className="px-3 py-2">Absent/Leave</th>
                                <th className="px-3 py-2 text-right">Attendance %</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {periodAnalytics.subjectAttendance.map((sa) => (
                                <tr key={sa.subjectId}>
                                  <td className="px-3 py-2 font-medium">{sa.subjectName}</td>
                                  <td className="px-3 py-2">{sa.totalSessions}</td>
                                  <td className="px-3 py-2">{sa.present}</td>
                                  <td className="px-3 py-2">{sa.late}</td>
                                  <td className="px-3 py-2">
                                    {sa.absent} / {sa.leave}
                                  </td>
                                  <td className="px-3 py-2 text-right font-semibold">
                                    {formatPercent(sa.percentage)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Test-wise Marks */}
                      <div>
                        <p className="mb-2 font-semibold text-[#17365D]">
                          2. Test-wise Marks
                        </p>
                        {periodAnalytics.testHistory.length === 0 ? (
                          <p className="rounded-lg border border-slate-200 p-3 text-slate-500">
                            No tests recorded in this reporting period.
                          </p>
                        ) : (
                          <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                  <th className="px-3 py-2">Date</th>
                                  <th className="px-3 py-2">Test</th>
                                  <th className="px-3 py-2">Subject</th>
                                  <th className="px-3 py-2">Score</th>
                                  <th className="px-3 py-2">%</th>
                                  <th className="px-3 py-2 text-right">Result</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {periodAnalytics.testHistory.map((t) => (
                                  <tr key={t.test.id}>
                                    <td className="px-3 py-2">{formatDate(t.test.testDate)}</td>
                                    <td className="px-3 py-2 font-medium">{t.test.name}</td>
                                    <td className="px-3 py-2">{t.subjectCode}</td>
                                    <td className="px-3 py-2">
                                      {t.mark.status === 'Evaluated'
                                        ? `${t.mark.marksObtained}/${t.test.maxMarks}`
                                        : t.mark.status}
                                    </td>
                                    <td className="px-3 py-2">{formatPercent(t.percentage)}</td>
                                    <td className="px-3 py-2 text-right font-semibold">
                                      {t.resultStatus}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Subject Performance Chart */}
                      {chartData.length > 0 && (
                        <div>
                          <p className="mb-2 font-semibold text-[#17365D]">
                            3. Subject-wise Performance Chart (%)
                          </p>
                          <div className="h-48 rounded-lg border border-slate-200 p-2">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748B' }} />
                                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                                <Tooltip />
                                <Bar
                                  dataKey="average"
                                  name="Avg %"
                                  fill="#2563EB"
                                  radius={[4, 4, 0, 0]}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}

                      {/* Observations */}
                      <div className="rounded-lg border border-slate-200 p-3.5">
                        <p className="font-semibold text-[#17365D]">4. Teacher Observations</p>
                        <p className="mt-1 text-slate-700">{observations}</p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
