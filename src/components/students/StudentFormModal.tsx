import * as React from 'react'
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldLabel, Input, SelectInput, Textarea } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { cn, getTodayISO } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'
import type { Gender, Student, StudentStatus } from '@/types/domain'
import { generateNextStudentCode } from '@/utils/analytics'

interface StudentFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingStudent?: Student | null
  defaultBatchId?: string
  onSaved?: (student: Student) => void
}

const STATUS_OPTIONS: StudentStatus[] = [
  'Active',
  'On Hold',
  'Inactive',
  'Completed',
  'Dropped',
]

export function StudentFormModal({
  open,
  onOpenChange,
  editingStudent,
  defaultBatchId,
  onSaved,
}: StudentFormModalProps) {
  const { state, saveStudent } = useAppStore()
  const { toast } = useToast()

  const activeYear = state.academicYears.find((y) => y.isActive) ?? state.academicYears[0]

  const [fullName, setFullName] = React.useState('')
  const [dob, setDob] = React.useState('2010-05-15')
  const [gender, setGender] = React.useState<Gender>('Male')
  const [studentPhone, setStudentPhone] = React.useState('')
  const [parentName, setParentName] = React.useState('')
  const [parentPhone, setParentPhone] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [address, setAddress] = React.useState('')
  const [academicYearId, setAcademicYearId] = React.useState('')
  const [standardId, setStandardId] = React.useState('')
  const [streamId, setStreamId] = React.useState('')
  const [batchId, setBatchId] = React.useState('')
  const [optionalSelections, setOptionalSelections] = React.useState<Record<string, string[]>>({})
  const [admissionDate, setAdmissionDate] = React.useState(getTodayISO())
  const [status, setStatus] = React.useState<StudentStatus>('Active')
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) return
    setFormError(null)

    if (editingStudent) {
      setFullName(editingStudent.fullName)
      setDob(editingStudent.dob)
      setGender(editingStudent.gender)
      setStudentPhone(editingStudent.studentPhone)
      setParentName(editingStudent.parentName)
      setParentPhone(editingStudent.parentPhone)
      setEmail(editingStudent.email)
      setAddress(editingStudent.address)
      setAcademicYearId(editingStudent.academicYearId)
      setStandardId(editingStudent.standardId)
      setStreamId(editingStudent.streamId)
      setBatchId(editingStudent.batchId)
      setOptionalSelections(structuredClone(editingStudent.optionalSelections))
      setAdmissionDate(editingStudent.admissionDate)
      setStatus(editingStudent.status)
      return
    }

    const initialBatch =
      (defaultBatchId ? state.batches.find((b) => b.id === defaultBatchId) : undefined) ??
      state.batches.find((b) => b.isActive) ??
      state.batches[0]

    setFullName('')
    setDob('2010-06-15')
    setGender('Male')
    setStudentPhone('')
    setParentName('')
    setParentPhone('')
    setEmail('')
    setAddress('')
    setAcademicYearId(initialBatch?.academicYearId ?? activeYear?.id ?? '')
    setStandardId(initialBatch?.standardId ?? state.standards[0]?.id ?? '')
    setStreamId(initialBatch?.streamId ?? state.streams[0]?.id ?? '')
    setBatchId(initialBatch?.id ?? '')
    setOptionalSelections({})
    setAdmissionDate(getTodayISO())
    setStatus('Active')
  }, [open, editingStudent, defaultBatchId, state.batches, state.standards, state.streams, activeYear])

  // Available batches matching Year + Standard + Stream
  const matchingBatches = React.useMemo(() => {
    return state.batches.filter(
      (b) =>
        b.academicYearId === academicYearId &&
        b.standardId === standardId &&
        b.streamId === streamId
    )
  }, [state.batches, academicYearId, standardId, streamId])

  // Ensure selected batchId stays aligned when Year/Standard/Stream changes
  React.useEffect(() => {
    if (!open) return
    if (matchingBatches.length > 0 && !matchingBatches.some((b) => b.id === batchId)) {
      setBatchId(matchingBatches[0].id)
      setOptionalSelections({})
    } else if (matchingBatches.length === 0) {
      setBatchId('')
      setOptionalSelections({})
    }
  }, [matchingBatches, batchId, open])

  const selectedBatchConfig = React.useMemo(
    () => state.batchSubjectConfigs.find((c) => c.batchId === batchId),
    [state.batchSubjectConfigs, batchId]
  )

  const subjectMap = React.useMemo(
    () => new Map(state.subjects.map((s) => [s.id, s])),
    [state.subjects]
  )

  const yearLabel =
    state.academicYears.find((y) => y.id === academicYearId)?.label ?? '2026-27'
  const previewStudentCode = editingStudent
    ? editingStudent.studentCode
    : generateNextStudentCode(state.students, yearLabel)

  const toggleOptionalSubject = (
    groupId: string,
    subjectId: string,
    minSelect: number,
    maxSelect: number
  ) => {
    setOptionalSelections((prev) => {
      const current = prev[groupId] ?? []
      if (maxSelect === 1) {
        // Radio-like single choice (allow toggle off only if minSelect === 0)
        if (current.includes(subjectId) && minSelect === 0) {
          return { ...prev, [groupId]: [] }
        }
        return { ...prev, [groupId]: [subjectId] }
      }
      if (current.includes(subjectId)) {
        return { ...prev, [groupId]: current.filter((id) => id !== subjectId) }
      }
      if (current.length >= maxSelect) {
        toast({
          variant: 'info',
          title: 'Maximum selection reached',
          description: `You can choose up to ${maxSelect} subject(s) in this group.`,
        })
        return prev
      }
      return { ...prev, [groupId]: [...current, subjectId] }
    })
  }

  const handleBatchChange = (nextBatchId: string) => {
    setBatchId(nextBatchId)
    // Preserve valid optional selections only if group IDs still match; otherwise reset cleanly
    const nextCfg = state.batchSubjectConfigs.find((c) => c.batchId === nextBatchId)
    if (!nextCfg) {
      setOptionalSelections({})
      return
    }
    setOptionalSelections((prev) => {
      const cleaned: Record<string, string[]> = {}
      for (const grp of nextCfg.optionalGroups) {
        const oldSel = prev[grp.id] ?? []
        cleaned[grp.id] = oldSel.filter((id) => grp.subjectIds.includes(id))
      }
      return cleaned
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!fullName.trim() || !parentName.trim() || !parentPhone.trim() || !batchId) {
      const msg = 'Please complete Student Name, Guardian Name, Guardian Phone, and Batch.'
      setFormError(msg)
      toast({ variant: 'error', title: 'Validation error', description: msg })
      return
    }

    if (parentPhone.replace(/\D/g, '').length < 10) {
      const msg = 'Parent/Guardian phone must have at least 10 digits for WhatsApp reporting.'
      setFormError(msg)
      toast({ variant: 'error', title: 'Invalid phone number', description: msg })
      return
    }

    // Validate optional subject groups
    if (selectedBatchConfig) {
      for (const grp of selectedBatchConfig.optionalGroups) {
        const selectedCount = (optionalSelections[grp.id] ?? []).length
        if (selectedCount < grp.minSelect || selectedCount > grp.maxSelect) {
          const ruleText =
            grp.minSelect === grp.maxSelect
              ? `exactly ${grp.minSelect}`
              : `between ${grp.minSelect} and ${grp.maxSelect}`
          const msg = `Subject selection incomplete: "${grp.name}" requires ${ruleText} selection(s).`
          setFormError(msg)
          toast({ variant: 'error', title: 'Subject selection required', description: msg })
          return
        }
      }
    }

    const saved = saveStudent({
      id: editingStudent?.id,
      studentCode: previewStudentCode,
      fullName,
      dob,
      gender,
      studentPhone,
      parentName,
      parentPhone,
      email,
      address,
      academicYearId,
      standardId,
      streamId,
      batchId,
      optionalSelections,
      admissionDate,
      status,
    })

    toast({
      variant: 'success',
      title: editingStudent ? 'Student record updated' : 'Student registered',
      description: `${saved.fullName} (${saved.studentCode}) saved with ${saved.enrolledSubjectIds.length} subjects.`,
    })
    onSaved?.(saved)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent maxWidthClass="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {editingStudent
              ? `Edit Student — ${editingStudent.fullName}`
              : 'New Student Admission'}
          </DialogTitle>
          <DialogDescription>
            {editingStudent
              ? 'Changes update the existing student record in-place without creating duplicates.'
              : 'Select batch to auto-load compulsory subjects and optional subject rules.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <DialogBody className="space-y-6">
            {formError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Personal Details */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  1. Student & Guardian Information
                </h4>
                <Badge variant="navy">ID: {previewStudentCode}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <FieldLabel required>Full Name</FieldLabel>
                  <Input
                    placeholder="e.g., Aarav Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Date of Birth</FieldLabel>
                  <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
                </div>
                <div>
                  <FieldLabel required>Gender</FieldLabel>
                  <SelectInput
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel>Student Phone</FieldLabel>
                  <Input
                    placeholder="+91 98200 10XXX"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Email Address</FieldLabel>
                  <Input
                    type="email"
                    placeholder="student@demo.local"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Parent / Guardian Name</FieldLabel>
                  <Input
                    placeholder="e.g., Rajesh Sharma"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Parent Phone (WhatsApp)</FieldLabel>
                  <Input
                    placeholder="+91 98200 11XXX"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Admission Date</FieldLabel>
                  <Input
                    type="date"
                    value={admissionDate}
                    onChange={(e) => setAdmissionDate(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel>Residential Address</FieldLabel>
                  <Textarea
                    rows={2}
                    className="min-h-[60px]"
                    placeholder="Vikhroli East/West, Mumbai..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel required>Student Status</FieldLabel>
                  <SelectInput
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StudentStatus)}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </SelectInput>
                </div>
              </div>
            </div>

            {/* Academic Placement */}
            <div className="border-t border-slate-100 pt-5">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Academic Placement
              </h4>
              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <FieldLabel required>Academic Year</FieldLabel>
                  <SelectInput
                    value={academicYearId}
                    onChange={(e) => setAcademicYearId(e.target.value)}
                  >
                    {state.academicYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.label}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Standard</FieldLabel>
                  <SelectInput
                    value={standardId}
                    onChange={(e) => setStandardId(e.target.value)}
                  >
                    {state.standards.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Stream</FieldLabel>
                  <SelectInput
                    value={streamId}
                    onChange={(e) => setStreamId(e.target.value)}
                  >
                    {state.streams.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel required>Batch</FieldLabel>
                  <SelectInput
                    value={batchId}
                    onChange={(e) => handleBatchChange(e.target.value)}
                  >
                    {matchingBatches.length === 0 ? (
                      <option value="">No batches available</option>
                    ) : (
                      matchingBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.code})
                        </option>
                      ))
                    )}
                  </SelectInput>
                </div>
              </div>
            </div>

            {/* Subject Selection */}
            <div className="border-t border-slate-100 pt-5">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                3. Subject Enrollment (Compulsory & Optional)
              </h4>

              {!batchId || !selectedBatchConfig ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  No subject rules configured for the selected batch yet. Please configure subjects
                  in Subject Management or select another batch.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Compulsory */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#172033]">
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                        Compulsory Subjects (Auto-assigned)
                      </span>
                      <Badge variant="navy">
                        {selectedBatchConfig.compulsorySubjectIds.length} subjects
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedBatchConfig.compulsorySubjectIds.map((id) => {
                        const sub = subjectMap.get(id)
                        return (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#17365D]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            {sub?.name ?? id} ({sub?.code})
                          </span>
                        )
                      })}
                    </div>
                  </div>

                  {/* Optional Groups */}
                  {selectedBatchConfig.optionalGroups.map((grp) => {
                    const selected = optionalSelections[grp.id] ?? []
                    const isValid =
                      selected.length >= grp.minSelect && selected.length <= grp.maxSelect
                    return (
                      <div
                        key={grp.id}
                        className={cn(
                          'rounded-xl border p-3.5',
                          isValid
                            ? 'border-slate-200 bg-white'
                            : 'border-amber-300 bg-amber-50/30'
                        )}
                      >
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#172033]">{grp.name}</p>
                            <p className="text-[11px] text-slate-500">
                              Select{' '}
                              {grp.minSelect === grp.maxSelect
                                ? `exactly ${grp.minSelect}`
                                : `between ${grp.minSelect} and ${grp.maxSelect}`}
                            </p>
                          </div>
                          <Badge variant={isValid ? 'success' : 'warning'}>
                            {selected.length} /{' '}
                            {grp.minSelect === grp.maxSelect
                              ? grp.minSelect
                              : `${grp.minSelect}-${grp.maxSelect}`}{' '}
                            selected
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {grp.subjectIds.map((subId) => {
                            const sub = subjectMap.get(subId)
                            const isPicked = selected.includes(subId)
                            return (
                              <button
                                key={subId}
                                type="button"
                                onClick={() =>
                                  toggleOptionalSubject(
                                    grp.id,
                                    subId,
                                    grp.minSelect,
                                    grp.maxSelect
                                  )
                                }
                                className={cn(
                                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                                  isPicked
                                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-2xs'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                )}
                              >
                                {sub?.name ?? subId} ({sub?.code})
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingStudent ? 'Save Student Changes' : 'Register Student'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
