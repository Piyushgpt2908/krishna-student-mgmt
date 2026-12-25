import * as React from 'react'
import { Edit2, Eye, Plus, Search, Users } from 'lucide-react'
import { StudentFormModal } from '@/components/students/StudentFormModal'
import { StudentProfileView } from '@/components/students/StudentProfileView'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, SelectInput } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { formatPercent } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { NavSection, Student, StudentStatus } from '@/types/domain'
import { computeStudentAnalytics, getBatchDisplayName } from '@/utils/analytics'

interface StudentsPageProps {
  initialBatchId?: string
  initialStudentId?: string
  onNavigate: (
    section: NavSection,
    context?: { studentId?: string; testId?: string; reportType?: 'test' | 'monthly' }
  ) => void
}

const STATUS_BADGE: Record<StudentStatus, 'success' | 'warning' | 'default' | 'blue' | 'danger'> = {
  Active: 'success',
  'On Hold': 'warning',
  Inactive: 'default',
  Completed: 'blue',
  Dropped: 'danger',
}

export function StudentsPage({
  initialBatchId,
  initialStudentId,
  onNavigate,
}: StudentsPageProps) {
  const { state, updateStudentStatus } = useAppStore()
  const { toast } = useToast()

  const [search, setSearch] = React.useState('')
  const [yearFilter, setYearFilter] = React.useState('all')
  const [stdFilter, setStdFilter] = React.useState('all')
  const [streamFilter, setStreamFilter] = React.useState('all')
  const [batchFilter, setBatchFilter] = React.useState(initialBatchId ?? 'all')
  const [statusFilter, setStatusFilter] = React.useState('all')

  const [formOpen, setFormOpen] = React.useState(false)
  const [editingStudent, setEditingStudent] = React.useState<Student | null>(null)
  const [selectedStudentId, setSelectedStudentId] = React.useState<string | null>(
    initialStudentId ?? null
  )

  React.useEffect(() => {
    if (initialBatchId) setBatchFilter(initialBatchId)
  }, [initialBatchId])

  React.useEffect(() => {
    if (initialStudentId) setSelectedStudentId(initialStudentId)
  }, [initialStudentId])

  const selectedStudent = React.useMemo(
    () => state.students.find((s) => s.id === selectedStudentId) ?? null,
    [state.students, selectedStudentId]
  )

  const filteredStudents = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.students.filter((stu) => {
      if (q) {
        const matchName = stu.fullName.toLowerCase().includes(q)
        const matchCode = stu.studentCode.toLowerCase().includes(q)
        if (!matchName && !matchCode) return false
      }
      if (yearFilter !== 'all' && stu.academicYearId !== yearFilter) return false
      if (stdFilter !== 'all' && stu.standardId !== stdFilter) return false
      if (streamFilter !== 'all' && stu.streamId !== streamFilter) return false
      if (batchFilter !== 'all' && stu.batchId !== batchFilter) return false
      if (statusFilter !== 'all' && stu.status !== statusFilter) return false
      return true
    })
  }, [state.students, search, yearFilter, stdFilter, streamFilter, batchFilter, statusFilter])

  if (selectedStudent) {
    return (
      <>
        <StudentProfileView
          student={selectedStudent}
          onBack={() => setSelectedStudentId(null)}
          onEdit={(stu) => {
            setEditingStudent(stu)
            setFormOpen(true)
          }}
          onNavigate={onNavigate}
        />
        <StudentFormModal
          open={formOpen}
          onOpenChange={setFormOpen}
          editingStudent={editingStudent}
        />
      </>
    )
  }

  const batchMap = new Map(state.batches.map((b) => [b.id, b]))
  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]))

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#172033]">
            Student Directory ({filteredStudents.length})
          </h2>
          <p className="text-xs text-slate-500">
            Search, filter, enroll optional subjects, or open complete student profiles
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setEditingStudent(null)
            setFormOpen(true)
          }}
        >
          <Plus className="h-4 w-4" /> Register New Student
        </Button>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="grid gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search by student name or ID (e.g., KCC-2026-001)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <SelectInput value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="all">All Academic Years</option>
            {state.academicYears.map((y) => (
              <option key={y.id} value={y.id}>
                AY {y.label}
              </option>
            ))}
          </SelectInput>
          <SelectInput value={stdFilter} onChange={(e) => setStdFilter(e.target.value)}>
            <option value="all">All Standards</option>
            {state.standards.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>
          <SelectInput value={streamFilter} onChange={(e) => setStreamFilter(e.target.value)}>
            <option value="all">All Streams</option>
            {state.streams.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>
          <div className="flex gap-2">
            <SelectInput value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
              <option value="all">All Batches</option>
              {state.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {getBatchDisplayName(b, state)}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              className="w-32"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Inactive">Inactive</option>
              <option value="Completed">Completed</option>
              <option value="Dropped">Dropped</option>
            </SelectInput>
          </div>
        </CardContent>
      </Card>

      {/* Directory Table */}
      <Card>
        <CardContent className="p-0">
          {filteredStudents.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No students found"
                description="Try clearing your search filters or register a new student."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch('')
                      setYearFilter('all')
                      setStdFilter('all')
                      setStreamFilter('all')
                      setBatchFilter('all')
                      setStatusFilter('all')
                    }}
                  >
                    Clear Filters
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Subjects</th>
                    <th className="px-4 py-3">Attendance</th>
                    <th className="px-4 py-3">Avg Score</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((stu) => {
                    const batch = batchMap.get(stu.batchId)
                    const stats = computeStudentAnalytics(stu, state)
                    const optionalCodes = stu.enrolledSubjectIds
                      .filter((id) => !stu.compulsorySubjectIds.includes(id))
                      .map((id) => subjectMap.get(id)?.code ?? id)

                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedStudentId(stu.id)}
                            className="text-left font-semibold text-[#17365D] hover:text-[#2563EB] hover:underline cursor-pointer"
                          >
                            {stu.fullName}
                          </button>
                          <div className="text-xs text-slate-500">
                            {stu.studentCode} • Guardian: {stu.parentName} ({stu.parentPhone})
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="font-medium text-[#172033]">
                            {batch ? getBatchDisplayName(batch, state) : '—'}
                          </div>
                          <div className="text-slate-400">{batch?.code}</div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="font-medium text-[#172033]">
                            {stu.enrolledSubjectIds.length} enrolled
                          </div>
                          <div className="text-slate-500">
                            Opt: {optionalCodes.length > 0 ? optionalCodes.join(', ') : 'None'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold">
                          <span
                            className={
                              stats.attendance.percentage !== null &&
                              stats.attendance.percentage < state.settings.lowAttendanceThreshold
                                ? 'text-red-600'
                                : 'text-[#172033]'
                            }
                          >
                            {formatPercent(stats.attendance.percentage)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-[#172033]">
                          {formatPercent(stats.weightedAveragePercent)}
                        </td>
                        <td className="px-4 py-3">
                          <SelectInput
                            aria-label={`Change status for ${stu.fullName}`}
                            className="h-7 w-28 px-2 text-xs"
                            value={stu.status}
                            onChange={(e) => {
                              const next = e.target.value as StudentStatus
                              updateStudentStatus(stu.id, next)
                              toast({
                                variant: 'info',
                                title: 'Status updated',
                                description: `${stu.fullName} set to ${next}.`,
                              })
                            }}
                          >
                            <option value="Active">Active</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Completed">Completed</option>
                            <option value="Dropped">Dropped</option>
                          </SelectInput>
                          <div className="mt-1">
                            <Badge variant={STATUS_BADGE[stu.status]} className="text-[10px]">
                              {stu.status}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedStudentId(stu.id)}
                              title="View Profile"
                            >
                              <Eye className="h-3.5 w-3.5" /> View
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingStudent(stu)
                                setFormOpen(true)
                              }}
                              title="Edit Student"
                            >
                              <Edit2 className="h-3.5 w-3.5" /> Edit
                            </Button>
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

      <StudentFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingStudent={editingStudent}
        defaultBatchId={batchFilter !== 'all' ? batchFilter : undefined}
      />
    </div>
  )
}
