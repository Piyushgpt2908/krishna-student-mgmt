import * as React from 'react'
import { ClipboardList, Plus, Save, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { FieldLabel, Input, SelectInput } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { formatDate, formatPercent, getTodayISO } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { MarkEntryStatus, TestType } from '@/types/domain'
import { getBatchDisplayName } from '@/utils/analytics'

interface DraftMarkRow {
  studentId: string
  status: MarkEntryStatus
  marksObtained: string
  remarks: string
}

const TEST_TYPES: TestType[] = [
  'Unit Test',
  'Weekly Test',
  'Chapter Test',
  'Term Exam',
  'Prelim Exam',
]

export function TestsPage() {
  const { state, createTest, deleteTest, saveTestMarks } = useAppStore()
  const { toast } = useToast()

  const [batchFilter, setBatchFilter] = React.useState('all')
  const [selectedTestId, setSelectedTestId] = React.useState(state.tests[0]?.id ?? '')
  const [createOpen, setCreateOpen] = React.useState(false)

  // Create Test form
  const activeYear = state.academicYears.find((y) => y.isActive) ?? state.academicYears[0]
  const [tYearId, setTYearId] = React.useState(activeYear?.id ?? '')
  const [tStdId, setTStdId] = React.useState(state.standards[0]?.id ?? '')
  const [tStreamId, setTStreamId] = React.useState(state.streams[0]?.id ?? '')
  const [tBatchId, setTBatchId] = React.useState(state.batches[0]?.id ?? '')
  const [tSubjectId, setTSubjectId] = React.useState('')
  const [tName, setTName] = React.useState('')
  const [tDate, setTDate] = React.useState(getTodayISO())
  const [tMaxMarks, setTMaxMarks] = React.useState('50')
  const [tPassMarks, setTPassMarks] = React.useState('18')
  const [tType, setTType] = React.useState<TestType>('Unit Test')

  // Matching batches for Create Test modal
  const createMatchingBatches = React.useMemo(
    () =>
      state.batches.filter(
        (b) =>
          b.academicYearId === tYearId &&
          b.standardId === tStdId &&
          b.streamId === tStreamId
      ),
    [state.batches, tYearId, tStdId, tStreamId]
  )

  React.useEffect(() => {
    if (createMatchingBatches.length > 0 && !createMatchingBatches.some((b) => b.id === tBatchId)) {
      setTBatchId(createMatchingBatches[0].id)
    } else if (createMatchingBatches.length === 0) {
      setTBatchId('')
    }
  }, [createMatchingBatches, tBatchId])

  const createBatchSubjects = React.useMemo(() => {
    const cfg = state.batchSubjectConfigs.find((c) => c.batchId === tBatchId)
    if (!cfg) return []
    const ids = Array.from(
      new Set([
        ...cfg.compulsorySubjectIds,
        ...cfg.optionalGroups.flatMap((g) => g.subjectIds),
      ])
    )
    return state.subjects.filter((s) => ids.includes(s.id) && s.isActive)
  }, [state.batchSubjectConfigs, state.subjects, tBatchId])

  React.useEffect(() => {
    if (createBatchSubjects.length > 0 && !createBatchSubjects.some((s) => s.id === tSubjectId)) {
      setTSubjectId(createBatchSubjects[0].id)
    } else if (createBatchSubjects.length === 0) {
      setTSubjectId('')
    }
  }, [createBatchSubjects, tSubjectId])

  const filteredTests = React.useMemo(() => {
    return state.tests
      .filter((t) => batchFilter === 'all' || t.batchId === batchFilter)
      .sort((a, b) => b.testDate.localeCompare(a.testDate))
  }, [state.tests, batchFilter])

  React.useEffect(() => {
    if (filteredTests.length > 0 && !filteredTests.some((t) => t.id === selectedTestId)) {
      setSelectedTestId(filteredTests[0].id)
    }
  }, [filteredTests, selectedTestId])

  const selectedTest = state.tests.find((t) => t.id === selectedTestId) ?? null

  // Strictly eligible students enrolled in test's batch + subject
  const eligibleStudents = React.useMemo(() => {
    if (!selectedTest) return []
    return state.students
      .filter(
        (stu) =>
          stu.batchId === selectedTest.batchId &&
          stu.status === 'Active' &&
          stu.enrolledSubjectIds.includes(selectedTest.subjectId)
      )
      .sort((a, b) => a.studentCode.localeCompare(b.studentCode))
  }, [state.students, selectedTest])

  // Spreadsheet draft rows
  const [rows, setRows] = React.useState<Record<string, DraftMarkRow>>({})

  React.useEffect(() => {
    if (!selectedTest) {
      setRows({})
      return
    }
    const existingMarks = new Map(
      state.testMarks
        .filter((m) => m.testId === selectedTest.id)
        .map((m) => [m.studentId, m])
    )
    const nextRows: Record<string, DraftMarkRow> = {}
    for (const stu of eligibleStudents) {
      const m = existingMarks.get(stu.id)
      nextRows[stu.id] = {
        studentId: stu.id,
        status: m?.status ?? 'Evaluated',
        marksObtained:
          m?.status === 'Evaluated' && m.marksObtained !== null ? String(m.marksObtained) : '',
        remarks: m?.remarks ?? '',
      }
    }
    setRows(nextRows)
  }, [selectedTest, eligibleStudents, state.testMarks])

  const handleCreateTest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!tName.trim() || !tBatchId || !tSubjectId || !tDate) {
      toast({
        variant: 'error',
        title: 'Missing fields',
        description: 'Please enter test name, batch, subject, and date.',
      })
      return
    }
    const maxM = Number(tMaxMarks)
    const passM = Number(tPassMarks)
    if (Number.isNaN(maxM) || maxM <= 0 || Number.isNaN(passM) || passM < 0 || passM > maxM) {
      toast({
        variant: 'error',
        title: 'Invalid marks setup',
        description: 'Passing marks must be between 0 and Maximum marks.',
      })
      return
    }
    const created = createTest({
      name: tName.trim(),
      academicYearId: tYearId,
      standardId: tStdId,
      streamId: tStreamId,
      batchId: tBatchId,
      subjectId: tSubjectId,
      testDate: tDate,
      maxMarks: maxM,
      passingMarks: passM,
      testType: tType,
    })
    setSelectedTestId(created.id)
    setTName('')
    setCreateOpen(false)
    toast({
      variant: 'success',
      title: 'Test created',
      description: `${created.name} is ready for marks entry.`,
    })
  }

  const updateRow = (studentId: string, patch: Partial<DraftMarkRow>) => {
    setRows((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], ...patch },
    }))
  }

  const handleSaveMarks = () => {
    if (!selectedTest) return
    const entries: Array<{
      studentId: string
      status: MarkEntryStatus
      marksObtained: number | null
      remarks: string
    }> = []

    for (const stu of eligibleStudents) {
      const row = rows[stu.id]
      if (!row) continue
      if (row.status === 'Evaluated') {
        if (row.marksObtained.trim() === '') {
          toast({
            variant: 'error',
            title: 'Missing score',
            description: `Enter marks for ${stu.fullName} or change status to Absent / Exempted.`,
          })
          return
        }
        const score = Number(row.marksObtained)
        if (Number.isNaN(score) || score < 0 || score > selectedTest.maxMarks) {
          toast({
            variant: 'error',
            title: 'Marks out of range',
            description: `${stu.fullName}'s score must be between 0 and ${selectedTest.maxMarks}.`,
          })
          return
        }
        entries.push({
          studentId: stu.id,
          status: 'Evaluated',
          marksObtained: score,
          remarks: row.remarks.trim(),
        })
      } else {
        entries.push({
          studentId: stu.id,
          status: row.status,
          marksObtained: null,
          remarks: row.remarks.trim(),
        })
      }
    }

    saveTestMarks({ testId: selectedTest.id, entries })
    toast({
      variant: 'success',
      title: 'Marks saved',
      description: `Saved marks for ${entries.length} student(s) in ${selectedTest.name}.`,
    })
  }

  const batchMap = new Map(state.batches.map((b) => [b.id, b]))
  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]))

  // Live summary of spreadsheet
  const summary = React.useMemo(() => {
    if (!selectedTest) return { avgPct: null, passCount: 0, evaluatedCount: 0 }
    let sum = 0
    let evalCnt = 0
    let passCnt = 0
    for (const stu of eligibleStudents) {
      const row = rows[stu.id]
      if (row?.status === 'Evaluated' && row.marksObtained.trim() !== '') {
        const val = Number(row.marksObtained)
        if (!Number.isNaN(val)) {
          evalCnt += 1
          sum += val
          if (val >= selectedTest.passingMarks) passCnt += 1
        }
      }
    }
    return {
      avgPct: evalCnt > 0 ? (sum / (evalCnt * selectedTest.maxMarks)) * 100 : null,
      passCount: passCnt,
      evaluatedCount: evalCnt,
    }
  }, [rows, eligibleStudents, selectedTest])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#172033]">
            Tests & Spreadsheet Marks Entry
          </h2>
          <p className="text-xs text-slate-500">
            Create tests and enter marks exclusively for students enrolled in the test subject
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SelectInput
            className="w-56"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
          >
            <option value="all">All Batches</option>
            {state.batches.map((b) => (
              <option key={b.id} value={b.id}>
                {getBatchDisplayName(b, state)}
              </option>
            ))}
          </SelectInput>
          <Button variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Create Test
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Test List */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-sm">Tests ({filteredTests.length})</CardTitle>
            <CardDescription>Select a test to enter or update marks</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[580px] space-y-2 overflow-y-auto">
            {filteredTests.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="No tests found"
                description="Create a new test to start entering marks."
              />
            ) : (
              filteredTests.map((t) => {
                const batch = batchMap.get(t.batchId)
                const sub = subjectMap.get(t.subjectId)
                const isSelected = t.id === selectedTestId
                const marksCount = state.testMarks.filter((m) => m.testId === t.id).length
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTestId(t.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#172033]">{t.name}</span>
                      <Badge variant={marksCount > 0 ? 'success' : 'warning'} className="text-[10px]">
                        {marksCount > 0 ? `${marksCount} graded` : 'Pending'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">
                      {batch ? getBatchDisplayName(batch, state) : t.batchId}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {sub?.name ?? t.subjectId} • Max {t.maxMarks}
                      </span>
                      <span>{formatDate(t.testDate)}</span>
                    </div>
                  </button>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Spreadsheet Marks Entry */}
        <Card className="lg:col-span-8">
          {!selectedTest ? (
            <CardContent className="p-8">
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="Select a test"
                description="Choose a test from the list or create a new test."
              />
            </CardContent>
          ) : (
            <>
              <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-100 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{selectedTest.name}</CardTitle>
                    <Badge variant="navy">{selectedTest.testType}</Badge>
                  </div>
                  <CardDescription>
                    {batchMap.get(selectedTest.batchId)
                      ? getBatchDisplayName(batchMap.get(selectedTest.batchId)!, state)
                      : ''}{' '}
                    • {subjectMap.get(selectedTest.subjectId)?.name} • Date:{' '}
                    {formatDate(selectedTest.testDate)} • Max: {selectedTest.maxMarks} (Pass:{' '}
                    {selectedTest.passingMarks})
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => {
                      deleteTest(selectedTest.id)
                      toast({
                        variant: 'info',
                        title: 'Test deleted',
                        description: `${selectedTest.name} removed.`,
                      })
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveMarks}
                    disabled={eligibleStudents.length === 0}
                  >
                    <Save className="h-3.5 w-3.5" /> Save Marks
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                <div className="flex flex-wrap gap-3 text-xs">
                  <Badge variant="blue">
                    Enrolled Students: {eligibleStudents.length}
                  </Badge>
                  <Badge variant="navy">
                    Evaluated: {summary.evaluatedCount}
                  </Badge>
                  <Badge variant="success">
                    Passed: {summary.passCount} / {summary.evaluatedCount}
                  </Badge>
                  <Badge variant="default">
                    Batch Avg: {formatPercent(summary.avgPct)}
                  </Badge>
                </div>

                {eligibleStudents.length === 0 ? (
                  <EmptyState
                    icon={<ClipboardList className="h-5 w-5" />}
                    title="No eligible students"
                    description="No active students in this batch are enrolled in this subject."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                        <tr>
                          <th className="px-3 py-2.5">Student Name</th>
                          <th className="px-3 py-2.5">Student ID</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5 w-20">Max</th>
                          <th className="px-3 py-2.5 w-28">Obtained</th>
                          <th className="px-3 py-2.5">Result</th>
                          <th className="px-3 py-2.5">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {eligibleStudents.map((stu) => {
                          const row = rows[stu.id] ?? {
                            studentId: stu.id,
                            status: 'Evaluated' as MarkEntryStatus,
                            marksObtained: '',
                            remarks: '',
                          }
                          const num =
                            row.status === 'Evaluated' && row.marksObtained.trim() !== ''
                              ? Number(row.marksObtained)
                              : null
                          const pct =
                            num !== null && !Number.isNaN(num)
                              ? (num / selectedTest.maxMarks) * 100
                              : null
                          const resultLabel =
                            row.status !== 'Evaluated'
                              ? row.status
                              : num === null || Number.isNaN(num)
                              ? 'Pending'
                              : num >= selectedTest.passingMarks
                              ? 'Pass'
                              : 'Fail'

                          return (
                            <tr key={stu.id} className="hover:bg-slate-50/50">
                              <td className="px-3 py-2 font-medium text-[#172033]">
                                {stu.fullName}
                              </td>
                              <td className="px-3 py-2 text-xs text-slate-500">
                                {stu.studentCode}
                              </td>
                              <td className="px-3 py-2">
                                <SelectInput
                                  className="h-8 w-28 px-2 text-xs"
                                  value={row.status}
                                  onChange={(e) =>
                                    updateRow(stu.id, {
                                      status: e.target.value as MarkEntryStatus,
                                      marksObtained:
                                        e.target.value === 'Evaluated' ? row.marksObtained : '',
                                    })
                                  }
                                >
                                  <option value="Evaluated">Evaluated</option>
                                  <option value="Absent">Absent</option>
                                  <option value="Exempted">Exempted</option>
                                </SelectInput>
                              </td>
                              <td className="px-3 py-2 text-xs text-slate-500">
                                {selectedTest.maxMarks}
                              </td>
                              <td className="px-3 py-2">
                                <Input
                                  type="number"
                                  min={0}
                                  max={selectedTest.maxMarks}
                                  step="0.5"
                                  disabled={row.status !== 'Evaluated'}
                                  className="h-8 w-24 text-xs font-semibold"
                                  placeholder="0"
                                  value={row.marksObtained}
                                  onChange={(e) =>
                                    updateRow(stu.id, { marksObtained: e.target.value })
                                  }
                                />
                              </td>
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <Badge
                                    variant={
                                      resultLabel === 'Pass'
                                        ? 'success'
                                        : resultLabel === 'Fail'
                                        ? 'danger'
                                        : 'default'
                                    }
                                  >
                                    {resultLabel}
                                  </Badge>
                                  {pct !== null && (
                                    <span className="text-[11px] text-slate-500">
                                      {pct.toFixed(0)}%
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-2">
                                <Input
                                  className="h-8 min-w-[160px] text-xs"
                                  placeholder="Teacher remark..."
                                  value={row.remarks}
                                  onChange={(e) =>
                                    updateRow(stu.id, { remarks: e.target.value })
                                  }
                                />
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </>
          )}
        </Card>
      </div>

      {/* Create Test Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent maxWidthClass="max-w-xl">
          <DialogHeader>
            <DialogTitle>Create New Test</DialogTitle>
            <DialogDescription>
              Schedule a test or exam for a specific batch and subject.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTest}>
            <DialogBody className="space-y-3">
              <div>
                <FieldLabel required>Test Name</FieldLabel>
                <Input
                  placeholder="e.g., Unit Test 2 – Partnership Accounts"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <FieldLabel required>Academic Year</FieldLabel>
                  <SelectInput value={tYearId} onChange={(e) => setTYearId(e.target.value)}>
                    {state.academicYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.label}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Standard</FieldLabel>
                  <SelectInput value={tStdId} onChange={(e) => setTStdId(e.target.value)}>
                    {state.standards.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Stream</FieldLabel>
                  <SelectInput value={tStreamId} onChange={(e) => setTStreamId(e.target.value)}>
                    {state.streams.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel required>Batch</FieldLabel>
                  <SelectInput value={tBatchId} onChange={(e) => setTBatchId(e.target.value)}>
                    {createMatchingBatches.length === 0 ? (
                      <option value="">No batches available</option>
                    ) : (
                      createMatchingBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.code})
                        </option>
                      ))
                    )}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Subject</FieldLabel>
                  <SelectInput value={tSubjectId} onChange={(e) => setTSubjectId(e.target.value)}>
                    {createBatchSubjects.length === 0 ? (
                      <option value="">No subjects</option>
                    ) : (
                      createBatchSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.code})
                        </option>
                      ))
                    )}
                  </SelectInput>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <FieldLabel required>Test Date</FieldLabel>
                  <Input type="date" value={tDate} onChange={(e) => setTDate(e.target.value)} />
                </div>
                <div>
                  <FieldLabel required>Test Type</FieldLabel>
                  <SelectInput
                    value={tType}
                    onChange={(e) => setTType(e.target.value as TestType)}
                  >
                    {TEST_TYPES.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Max Marks</FieldLabel>
                  <Input
                    type="number"
                    min={1}
                    value={tMaxMarks}
                    onChange={(e) => setTMaxMarks(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Passing Marks</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    value={tPassMarks}
                    onChange={(e) => setTPassMarks(e.target.value)}
                  />
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Create Test
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
