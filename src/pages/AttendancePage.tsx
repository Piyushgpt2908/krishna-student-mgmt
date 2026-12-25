import * as React from 'react'
import {
  AlertTriangle,
  CheckCheck,
  History,
  Save,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { FieldLabel, Input, SelectInput } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/toast'
import { cn, formatDate, formatPercent, getTodayISO } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { AttendanceStatus } from '@/types/domain'
import { computeStudentAnalytics, getBatchDisplayName } from '@/utils/analytics'

const ATTENDANCE_STATUSES: AttendanceStatus[] = ['Present', 'Absent', 'Leave', 'Late']

export function AttendancePage() {
  const { state, saveAttendanceSession } = useAppStore()
  const { toast } = useToast()

  const activeYear = state.academicYears.find((y) => y.isActive) ?? state.academicYears[0]
  const [yearId, setYearId] = React.useState(activeYear?.id ?? '')
  const [standardId, setStandardId] = React.useState(state.standards[0]?.id ?? '')
  const [streamId, setStreamId] = React.useState(state.streams[0]?.id ?? '')
  const [batchId, setBatchId] = React.useState('')
  const [subjectId, setSubjectId] = React.useState('')
  const [date, setDate] = React.useState(getTodayISO())
  const [topic, setTopic] = React.useState('')
  const [teacherId, setTeacherId] = React.useState('')

  const [loadedKey, setLoadedKey] = React.useState<string | null>(null)
  const [draftStatuses, setDraftStatuses] = React.useState<Record<string, AttendanceStatus>>({})
  const [historyBatchFilter, setHistoryBatchFilter] = React.useState('all')
  const [monthFilter, setMonthFilter] = React.useState('2026-12')

  const matchingBatches = React.useMemo(
    () =>
      state.batches.filter(
        (b) =>
          b.academicYearId === yearId &&
          b.standardId === standardId &&
          b.streamId === streamId
      ),
    [state.batches, yearId, standardId, streamId]
  )

  React.useEffect(() => {
    if (matchingBatches.length > 0 && !matchingBatches.some((b) => b.id === batchId)) {
      setBatchId(matchingBatches[0].id)
    } else if (matchingBatches.length === 0) {
      setBatchId('')
    }
  }, [matchingBatches, batchId])

  // Available subjects configured for selected batch
  const batchSubjects = React.useMemo(() => {
    const cfg = state.batchSubjectConfigs.find((c) => c.batchId === batchId)
    if (!cfg) return []
    const ids = Array.from(
      new Set([
        ...cfg.compulsorySubjectIds,
        ...cfg.optionalGroups.flatMap((g) => g.subjectIds),
      ])
    )
    return state.subjects.filter((s) => ids.includes(s.id) && s.isActive)
  }, [state.batchSubjectConfigs, state.subjects, batchId])

  React.useEffect(() => {
    if (batchSubjects.length > 0 && !batchSubjects.some((s) => s.id === subjectId)) {
      setSubjectId(batchSubjects[0].id)
    } else if (batchSubjects.length === 0) {
      setSubjectId('')
    }
  }, [batchSubjects, subjectId])

  // Strictly enrolled active students for batch + subject
  const enrolledStudents = React.useMemo(() => {
    if (!batchId || !subjectId) return []
    return state.students
      .filter(
        (stu) =>
          stu.batchId === batchId &&
          stu.status === 'Active' &&
          stu.enrolledSubjectIds.includes(subjectId)
      )
      .sort((a, b) => a.studentCode.localeCompare(b.studentCode))
  }, [state.students, batchId, subjectId])

  const existingSession = React.useMemo(
    () =>
      state.attendanceSessions.find(
        (s) => s.batchId === batchId && s.subjectId === subjectId && s.date === date
      ) ?? null,
    [state.attendanceSessions, batchId, subjectId, date]
  )

  const currentSelectionKey = `${batchId}|${subjectId}|${date}`

  const handleLoadStudents = () => {
    if (!batchId || !subjectId || !date) {
      toast({
        variant: 'error',
        title: 'Incomplete selection',
        description: 'Select Batch, Subject, and Date first.',
      })
      return
    }

    const nextDraft: Record<string, AttendanceStatus> = {}
    if (existingSession) {
      setTopic(existingSession.topic ?? '')
      setTeacherId(existingSession.teacherId ?? '')
      const sessionRecords = state.attendanceRecords.filter(
        (r) => r.sessionId === existingSession.id
      )
      const recMap = new Map(sessionRecords.map((r) => [r.studentId, r.status]))
      for (const stu of enrolledStudents) {
        nextDraft[stu.id] = recMap.get(stu.id) ?? 'Present'
      }
      toast({
        variant: 'info',
        title: 'Existing session loaded',
        description: 'Duplicate prevention active — saving will update this session (authorized correction).',
      })
    } else {
      setTopic('')
      const defaultTeacher = state.teachers.find(
        (t) => t.batchIds.includes(batchId) && t.subjectIds.includes(subjectId)
      )
      setTeacherId(defaultTeacher?.id ?? '')
      for (const stu of enrolledStudents) {
        nextDraft[stu.id] = 'Present'
      }
    }

    setDraftStatuses(nextDraft)
    setLoadedKey(currentSelectionKey)
  }

  // Keep loaded draft synced if user switches selection cleanly
  const isLoaded = loadedKey === currentSelectionKey

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {}
    for (const stu of enrolledStudents) {
      next[stu.id] = 'Present'
    }
    setDraftStatuses(next)
  }

  const handleSaveAttendance = () => {
    if (!isLoaded || enrolledStudents.length === 0) return

    const { isUpdate } = saveAttendanceSession({
      academicYearId: yearId,
      standardId,
      streamId,
      batchId,
      subjectId,
      date,
      topic,
      teacherId: teacherId || undefined,
      entries: enrolledStudents.map((stu) => ({
        studentId: stu.id,
        status: draftStatuses[stu.id] ?? 'Present',
      })),
      correctedBy: 'Admin Staff',
    })

    toast({
      variant: 'success',
      title: isUpdate ? 'Attendance updated' : 'Attendance saved',
      description: `${enrolledStudents.length} student record(s) saved for ${formatDate(date)}.`,
    })
  }

  const counts = React.useMemo(() => {
    const c = { Present: 0, Absent: 0, Leave: 0, Late: 0 }
    for (const stu of enrolledStudents) {
      const st = draftStatuses[stu.id] ?? 'Present'
      c[st] += 1
    }
    return c
  }, [enrolledStudents, draftStatuses])

  const loadSessionForCorrection = (sessionId: string) => {
    const ses = state.attendanceSessions.find((s) => s.id === sessionId)
    if (!ses) return
    setYearId(ses.academicYearId)
    setStandardId(ses.standardId)
    setStreamId(ses.streamId)
    setBatchId(ses.batchId)
    setSubjectId(ses.subjectId)
    setDate(ses.date)
    setTopic(ses.topic ?? '')
    setTeacherId(ses.teacherId ?? '')

    const enrolled = state.students.filter(
      (stu) =>
        stu.batchId === ses.batchId &&
        stu.status === 'Active' &&
        stu.enrolledSubjectIds.includes(ses.subjectId)
    )
    const recs = new Map(
      state.attendanceRecords
        .filter((r) => r.sessionId === ses.id)
        .map((r) => [r.studentId, r.status])
    )
    const nextDraft: Record<string, AttendanceStatus> = {}
    for (const stu of enrolled) {
      nextDraft[stu.id] = recs.get(stu.id) ?? 'Present'
    }
    setDraftStatuses(nextDraft)
    setLoadedKey(`${ses.batchId}|${ses.subjectId}|${ses.date}`)
    toast({
      variant: 'info',
      title: 'Session opened for review',
      description: `Loaded attendance for ${formatDate(ses.date)}.`,
    })
  }

  const batchMap = new Map(state.batches.map((b) => [b.id, b]))
  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]))

  return (
    <div className="space-y-5">
      <Tabs defaultValue="mark">
        <TabsList>
          <TabsTrigger value="mark">Mark / Correct Attendance</TabsTrigger>
          <TabsTrigger value="history">
            Session History ({state.attendanceSessions.length})
          </TabsTrigger>
          <TabsTrigger value="monthly">Monthly Attendance %</TabsTrigger>
        </TabsList>

        {/* Tab 1: Mark Attendance */}
        <TabsContent value="mark" className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Select Session Context</CardTitle>
              <CardDescription>
                Only students enrolled in the selected subject are loaded. Duplicate sessions for
                the same batch, subject, and date are automatically prevented.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div>
                  <FieldLabel required>Academic Year</FieldLabel>
                  <SelectInput value={yearId} onChange={(e) => setYearId(e.target.value)}>
                    {state.academicYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.label}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Standard</FieldLabel>
                  <SelectInput value={standardId} onChange={(e) => setStandardId(e.target.value)}>
                    {state.standards.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Stream</FieldLabel>
                  <SelectInput value={streamId} onChange={(e) => setStreamId(e.target.value)}>
                    {state.streams.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Batch</FieldLabel>
                  <SelectInput value={batchId} onChange={(e) => setBatchId(e.target.value)}>
                    {matchingBatches.length === 0 ? (
                      <option value="">No batches</option>
                    ) : (
                      matchingBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.code})
                        </option>
                      ))
                    )}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Subject</FieldLabel>
                  <SelectInput value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                    {batchSubjects.length === 0 ? (
                      <option value="">No subjects</option>
                    ) : (
                      batchSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.code})
                        </option>
                      ))
                    )}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Date</FieldLabel>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="text-xs text-slate-500">
                  {existingSession ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Session already recorded for this date — loading will open authorized correction mode.
                    </span>
                  ) : (
                    <span>
                      Eligible active students in this subject:{' '}
                      <strong className="text-[#172033]">{enrolledStudents.length}</strong>
                    </span>
                  )}
                </div>
                <Button variant="primary" onClick={handleLoadStudents}>
                  <Users className="h-4 w-4" /> Load Enrolled Students
                </Button>
              </div>
            </CardContent>
          </Card>

          {isLoaded && (
            <Card>
              <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>Attendance Register</CardTitle>
                    {existingSession && <Badge variant="warning">Correction Mode</Badge>}
                  </div>
                  <CardDescription>
                    {batchMap.get(batchId)
                      ? getBatchDisplayName(batchMap.get(batchId)!, state)
                      : ''}{' '}
                    • {subjectMap.get(subjectId)?.name} • {formatDate(date)}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" onClick={markAllPresent}>
                    <CheckCheck className="h-3.5 w-3.5" /> Mark All Present
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={handleSaveAttendance}
                    disabled={enrolledStudents.length === 0}
                  >
                    <Save className="h-3.5 w-3.5" />{' '}
                    {existingSession ? 'Update Attendance' : 'Save Attendance'}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Topic Covered (Optional)</FieldLabel>
                    <Input
                      placeholder="e.g., Depreciation Methods – Straight Line"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel>Faculty</FieldLabel>
                    <SelectInput value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                      <option value="">Select Teacher (Optional)</option>
                      {state.teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.fullName}
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="success">Present: {counts.Present}</Badge>
                  <Badge variant="warning">Late: {counts.Late}</Badge>
                  <Badge variant="danger">Absent: {counts.Absent}</Badge>
                  <Badge variant="blue">Leave: {counts.Leave}</Badge>
                </div>

                {enrolledStudents.length === 0 ? (
                  <EmptyState
                    icon={<Users className="h-5 w-5" />}
                    title="No enrolled students"
                    description="No active students in this batch are enrolled in the selected subject."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Student ID</th>
                          <th className="px-4 py-2.5">Student Name</th>
                          <th className="px-4 py-2.5">Status Selection</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {enrolledStudents.map((stu) => {
                          const current = draftStatuses[stu.id] ?? 'Present'
                          return (
                            <tr key={stu.id} className="hover:bg-slate-50/60">
                              <td className="px-4 py-2.5 text-xs font-medium text-slate-600">
                                {stu.studentCode}
                              </td>
                              <td className="px-4 py-2.5 font-medium text-[#172033]">
                                {stu.fullName}
                              </td>
                              <td className="px-4 py-2.5">
                                <div className="inline-flex flex-wrap gap-1.5">
                                  {ATTENDANCE_STATUSES.map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() =>
                                        setDraftStatuses((prev) => ({ ...prev, [stu.id]: st }))
                                      }
                                      className={cn(
                                        'rounded-md border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                                        current === st &&
                                          st === 'Present' &&
                                          'border-emerald-600 bg-emerald-600 text-white',
                                        current === st &&
                                          st === 'Late' &&
                                          'border-amber-500 bg-amber-500 text-white',
                                        current === st &&
                                          st === 'Absent' &&
                                          'border-red-600 bg-red-600 text-white',
                                        current === st &&
                                          st === 'Leave' &&
                                          'border-[#2563EB] bg-[#2563EB] text-white',
                                        current !== st &&
                                          'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                      )}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Tab 2: Session History */}
        <TabsContent value="history">
          <Card>
            <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Recorded Attendance Sessions</CardTitle>
                <CardDescription>
                  Click "Review / Correct" on any session to load and edit records
                </CardDescription>
              </div>
              <SelectInput
                className="w-60"
                value={historyBatchFilter}
                onChange={(e) => setHistoryBatchFilter(e.target.value)}
              >
                <option value="all">All Batches</option>
                {state.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {getBatchDisplayName(b, state)}
                  </option>
                ))}
              </SelectInput>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Batch</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Topic</th>
                      <th className="px-4 py-3">Attendance</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.attendanceSessions
                      .filter(
                        (s) => historyBatchFilter === 'all' || s.batchId === historyBatchFilter
                      )
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((ses) => {
                        const recs = state.attendanceRecords.filter((r) => r.sessionId === ses.id)
                        const attended = recs.filter(
                          (r) => r.status === 'Present' || r.status === 'Late'
                        ).length
                        const batch = batchMap.get(ses.batchId)
                        const sub = subjectMap.get(ses.subjectId)

                        return (
                          <tr key={ses.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 text-xs whitespace-nowrap">
                              {formatDate(ses.date)}
                            </td>
                            <td className="px-4 py-3 text-xs font-medium text-[#172033]">
                              {batch ? getBatchDisplayName(batch, state) : ses.batchId}
                            </td>
                            <td className="px-4 py-3 text-xs">{sub?.name ?? ses.subjectId}</td>
                            <td className="px-4 py-3 text-xs text-slate-500">
                              {ses.topic || '—'}
                            </td>
                            <td className="px-4 py-3 text-xs font-semibold text-[#17365D]">
                              {attended} / {recs.length} (
                              {recs.length > 0 ? Math.round((attended / recs.length) * 100) : 0}%)
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => loadSessionForCorrection(ses.id)}
                              >
                                <History className="h-3.5 w-3.5" /> Review / Correct
                              </Button>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Monthly Attendance % */}
        <TabsContent value="monthly">
          <Card>
            <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Monthly Student Attendance Summary</CardTitle>
                <CardDescription>
                  Attendance % = (Present + Late) / Applicable Completed Sessions × 100
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <SelectInput
                  className="w-56"
                  value={historyBatchFilter}
                  onChange={(e) => setHistoryBatchFilter(e.target.value)}
                >
                  <option value="all">All Batches</option>
                  {state.batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {getBatchDisplayName(b, state)}
                    </option>
                  ))}
                </SelectInput>
                <SelectInput
                  className="w-36"
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                >
                  <option value="">All Months</option>
                  <option value="2026-12">Dec 2026</option>
                  <option value="2026-11">Nov 2026</option>
                  <option value="2026-10">Oct 2026</option>
                </SelectInput>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Batch</th>
                      <th className="px-4 py-3">Completed</th>
                      <th className="px-4 py-3">Present</th>
                      <th className="px-4 py-3">Late</th>
                      <th className="px-4 py-3">Absent</th>
                      <th className="px-4 py-3">Leave</th>
                      <th className="px-4 py-3">Attendance %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.students
                      .filter(
                        (s) =>
                          s.status === 'Active' &&
                          (historyBatchFilter === 'all' || s.batchId === historyBatchFilter)
                      )
                      .map((stu) => {
                        const range = monthFilter
                          ? { dateFrom: `${monthFilter}-01`, dateTo: `${monthFilter}-31` }
                          : undefined
                        const stats = computeStudentAnalytics(stu, state, range).attendance
                        const batch = batchMap.get(stu.batchId)
                        const isLow =
                          stats.percentage !== null &&
                          stats.percentage < state.settings.lowAttendanceThreshold
                        return (
                          <tr key={stu.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5">
                              <div className="font-medium text-[#172033]">{stu.fullName}</div>
                              <div className="text-[11px] text-slate-400">{stu.studentCode}</div>
                            </td>
                            <td className="px-4 py-2.5 text-xs">
                              {batch ? getBatchDisplayName(batch, state) : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-xs">{stats.totalSessions}</td>
                            <td className="px-4 py-2.5 text-xs text-emerald-700 font-medium">
                              {stats.present}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-amber-700 font-medium">
                              {stats.late}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-red-600 font-medium">
                              {stats.absent}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-blue-600 font-medium">
                              {stats.leave}
                            </td>
                            <td className="px-4 py-2.5">
                              <Badge variant={isLow ? 'danger' : stats.percentage === null ? 'default' : 'success'}>
                                {formatPercent(stats.percentage)}
                              </Badge>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
