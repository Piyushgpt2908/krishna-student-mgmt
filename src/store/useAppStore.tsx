import * as React from 'react'
import { generateId } from '@/lib/utils'
import { dataProvider } from '@/services/dataProvider'
import type {
  AcademicYear,
  ActivityLog,
  AppState,
  AttendanceRecord,
  AttendanceStatus,
  Batch,
  BatchSubjectConfig,
  InstituteSettings,
  MarkEntryStatus,
  Standard,
  Stream,
  Student,
  StudentStatus,
  Subject,
  Teacher,
  Test,
} from '@/types/domain'
import { generateNextStudentCode } from '@/utils/analytics'

export interface StudentPayload {
  id?: string
  studentCode?: string
  fullName: string
  dob: string
  gender: Student['gender']
  studentPhone: string
  parentName: string
  parentPhone: string
  email: string
  address: string
  academicYearId: string
  standardId: string
  streamId: string
  batchId: string
  optionalSelections: Record<string, string[]>
  admissionDate: string
  status: StudentStatus
}

export interface SaveAttendancePayload {
  academicYearId: string
  standardId: string
  streamId: string
  batchId: string
  subjectId: string
  date: string
  topic?: string
  teacherId?: string
  entries: Array<{
    studentId: string
    status: AttendanceStatus
    remarks?: string
  }>
  correctedBy?: string
}

export interface SaveMarksPayload {
  testId: string
  entries: Array<{
    studentId: string
    status: MarkEntryStatus
    marksObtained: number | null
    remarks: string
  }>
}

interface AppStoreValue {
  state: AppState
  // Academic Structure
  addAcademicYear: (payload: Omit<AcademicYear, 'id'>) => AcademicYear
  setActiveAcademicYear: (id: string) => void
  addStandard: (name: string) => Standard
  addStream: (name: string, code: string) => Stream
  addBatch: (payload: Omit<Batch, 'id'>) => Batch
  updateBatch: (batch: Batch) => void
  // Subjects & Config
  addSubject: (payload: Omit<Subject, 'id'>) => Subject
  updateSubject: (subject: Subject) => void
  saveBatchSubjectConfig: (config: Omit<BatchSubjectConfig, 'id' | 'updatedAt'>) => void
  copyBatchSubjectConfig: (fromBatchId: string, toBatchId: string) => boolean
  // Students
  saveStudent: (payload: StudentPayload) => Student
  updateStudentStatus: (studentId: string, status: StudentStatus) => void
  // Teachers
  saveTeacher: (payload: Omit<Teacher, 'id'> & { id?: string }) => Teacher
  // Attendance
  saveAttendanceSession: (payload: SaveAttendancePayload) => { isUpdate: boolean }
  // Tests & Marks
  createTest: (payload: Omit<Test, 'id' | 'createdAt'>) => Test
  deleteTest: (testId: string) => void
  saveTestMarks: (payload: SaveMarksPayload) => void
  // Activity & Settings
  logActivity: (category: ActivityLog['category'], title: string, description: string) => void
  updateSettings: (partial: Partial<InstituteSettings>) => void
  resetDemoData: () => void
}

const AppStoreContext = React.createContext<AppStoreValue | null>(null)

function prependActivity(
  logs: ActivityLog[],
  category: ActivityLog['category'],
  title: string,
  description: string
): ActivityLog[] {
  const entry: ActivityLog = {
    id: generateId('act'),
    timestamp: new Date().toISOString(),
    category,
    title,
    description,
  }
  return [entry, ...logs].slice(0, 40)
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AppState>(() => dataProvider.loadState())

  React.useEffect(() => {
    dataProvider.saveState(state)
  }, [state])

  const addAcademicYear = React.useCallback((payload: Omit<AcademicYear, 'id'>) => {
    const newYear: AcademicYear = { ...payload, id: generateId('ay') }
    setState((prev) => ({
      ...prev,
      academicYears: payload.isActive
        ? [...prev.academicYears.map((y) => ({ ...y, isActive: false })), newYear]
        : [...prev.academicYears, newYear],
      activityLogs: prependActivity(
        prev.activityLogs,
        'academic',
        'Academic Year Created',
        `Added academic year ${newYear.label}.`
      ),
    }))
    return newYear
  }, [])

  const setActiveAcademicYear = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      academicYears: prev.academicYears.map((y) => ({ ...y, isActive: y.id === id })),
    }))
  }, [])

  const addStandard = React.useCallback((name: string) => {
    const trimmed = name.trim()
    let created: Standard | null = null
    setState((prev) => {
      const nextOrder = prev.standards.reduce((max, s) => Math.max(max, s.order), 0) + 1
      created = { id: generateId('std'), name: trimmed, order: nextOrder }
      return {
        ...prev,
        standards: [...prev.standards, created],
        activityLogs: prependActivity(
          prev.activityLogs,
          'academic',
          'Standard Added',
          `Created new standard "${trimmed}".`
        ),
      }
    })
    return created!
  }, [])

  const addStream = React.useCallback((name: string, code: string) => {
    const created: Stream = {
      id: generateId('str'),
      name: name.trim(),
      code: code.trim().toUpperCase(),
    }
    setState((prev) => ({
      ...prev,
      streams: [...prev.streams, created],
      activityLogs: prependActivity(
        prev.activityLogs,
        'academic',
        'Stream Added',
        `Created new stream "${created.name}" (${created.code}).`
      ),
    }))
    return created
  }, [])

  const addBatch = React.useCallback((payload: Omit<Batch, 'id'>) => {
    const created: Batch = { ...payload, id: generateId('bat') }
    const defaultConfig: BatchSubjectConfig = {
      id: generateId('cfg'),
      batchId: created.id,
      compulsorySubjectIds: [],
      optionalGroups: [],
      updatedAt: new Date().toISOString(),
    }
    setState((prev) => ({
      ...prev,
      batches: [...prev.batches, created],
      batchSubjectConfigs: [...prev.batchSubjectConfigs, defaultConfig],
      activityLogs: prependActivity(
        prev.activityLogs,
        'academic',
        'Batch Created',
        `Created batch ${created.name} (${created.code}).`
      ),
    }))
    return created
  }, [])

  const updateBatch = React.useCallback((batch: Batch) => {
    setState((prev) => ({
      ...prev,
      batches: prev.batches.map((b) => (b.id === batch.id ? batch : b)),
      activityLogs: prependActivity(
        prev.activityLogs,
        'academic',
        'Batch Updated',
        `Updated batch ${batch.name} (${batch.code}).`
      ),
    }))
  }, [])

  const addSubject = React.useCallback((payload: Omit<Subject, 'id'>) => {
    const created: Subject = {
      ...payload,
      id: generateId('sub'),
      name: payload.name.trim(),
      code: payload.code.trim().toUpperCase(),
    }
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, created],
      activityLogs: prependActivity(
        prev.activityLogs,
        'academic',
        'Subject Added',
        `Added subject ${created.name} (${created.code}).`
      ),
    }))
    return created
  }, [])

  const updateSubject = React.useCallback((subject: Subject) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === subject.id ? subject : s)),
    }))
  }, [])

  const saveBatchSubjectConfig = React.useCallback(
    (config: Omit<BatchSubjectConfig, 'id' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      setState((prev) => {
        const existing = prev.batchSubjectConfigs.find((c) => c.batchId === config.batchId)
        const updatedConfig: BatchSubjectConfig = existing
          ? { ...existing, ...config, updatedAt: now }
          : { ...config, id: generateId('cfg'), updatedAt: now }

        const nextConfigs = existing
          ? prev.batchSubjectConfigs.map((c) => (c.batchId === config.batchId ? updatedConfig : c))
          : [...prev.batchSubjectConfigs, updatedConfig]

        // Sync compulsory subjects for students in this batch without losing their valid optional selections
        const validOptionalIds = new Set(config.optionalGroups.flatMap((g) => g.subjectIds))
        const nextStudents = prev.students.map((stu) => {
          if (stu.batchId !== config.batchId) return stu
          const nextOptSelections: Record<string, string[]> = {}
          for (const grp of config.optionalGroups) {
            const prevSel = stu.optionalSelections[grp.id] ?? []
            nextOptSelections[grp.id] = prevSel.filter((id) => grp.subjectIds.includes(id))
          }
          const optList = Object.values(nextOptSelections)
            .flat()
            .filter((id) => validOptionalIds.has(id))
          return {
            ...stu,
            compulsorySubjectIds: [...config.compulsorySubjectIds],
            optionalSelections: nextOptSelections,
            enrolledSubjectIds: Array.from(new Set([...config.compulsorySubjectIds, ...optList])),
            updatedAt: now,
          }
        })

        const batch = prev.batches.find((b) => b.id === config.batchId)
        return {
          ...prev,
          batchSubjectConfigs: nextConfigs,
          students: nextStudents,
          activityLogs: prependActivity(
            prev.activityLogs,
            'academic',
            'Subject Rules Updated',
            `Configured subjects & optional groups for ${batch ? batch.code : config.batchId}.`
          ),
        }
      })
    },
    []
  )

  const copyBatchSubjectConfig = React.useCallback((fromBatchId: string, toBatchId: string) => {
    let copied = false
    setState((prev) => {
      const source = prev.batchSubjectConfigs.find((c) => c.batchId === fromBatchId)
      if (!source) return prev
      copied = true
      const now = new Date().toISOString()
      const clonedGroups = source.optionalGroups.map((g) => ({
        ...g,
        id: generateId('grp'),
        subjectIds: [...g.subjectIds],
      }))
      const existing = prev.batchSubjectConfigs.find((c) => c.batchId === toBatchId)
      const nextCfg: BatchSubjectConfig = {
        id: existing?.id ?? generateId('cfg'),
        batchId: toBatchId,
        compulsorySubjectIds: [...source.compulsorySubjectIds],
        optionalGroups: clonedGroups,
        updatedAt: now,
      }
      const nextConfigs = existing
        ? prev.batchSubjectConfigs.map((c) => (c.batchId === toBatchId ? nextCfg : c))
        : [...prev.batchSubjectConfigs, nextCfg]

      const toBatch = prev.batches.find((b) => b.id === toBatchId)
      const fromBatch = prev.batches.find((b) => b.id === fromBatchId)
      return {
        ...prev,
        batchSubjectConfigs: nextConfigs,
        activityLogs: prependActivity(
          prev.activityLogs,
          'academic',
          'Subject Config Copied',
          `Copied subject rules from ${fromBatch?.code ?? fromBatchId} to ${toBatch?.code ?? toBatchId}.`
        ),
      }
    })
    return copied
  }, [])

  const saveStudent = React.useCallback((payload: StudentPayload) => {
    let savedStudent: Student | null = null
    const now = new Date().toISOString()

    setState((prev) => {
      const cfg = prev.batchSubjectConfigs.find((c) => c.batchId === payload.batchId)
      const compulsorySubjectIds = cfg ? [...cfg.compulsorySubjectIds] : []
      const optionalList = Object.values(payload.optionalSelections).flat()
      const enrolledSubjectIds = Array.from(new Set([...compulsorySubjectIds, ...optionalList]))

      if (payload.id) {
        // Edit existing student in-place — never duplicate
        const existing = prev.students.find((s) => s.id === payload.id)
        if (existing) {
          savedStudent = {
            ...existing,
            fullName: payload.fullName.trim(),
            dob: payload.dob,
            gender: payload.gender,
            studentPhone: payload.studentPhone.trim(),
            parentName: payload.parentName.trim(),
            parentPhone: payload.parentPhone.trim(),
            email: payload.email.trim(),
            address: payload.address.trim(),
            academicYearId: payload.academicYearId,
            standardId: payload.standardId,
            streamId: payload.streamId,
            batchId: payload.batchId,
            compulsorySubjectIds,
            optionalSelections: payload.optionalSelections,
            enrolledSubjectIds,
            admissionDate: payload.admissionDate,
            status: payload.status,
            updatedAt: now,
          }
          return {
            ...prev,
            students: prev.students.map((s) => (s.id === existing.id ? savedStudent! : s)),
            activityLogs: prependActivity(
              prev.activityLogs,
              'student',
              'Student Profile Updated',
              `Updated ${savedStudent.fullName} (${savedStudent.studentCode}).`
            ),
          }
        }
      }

      const yearObj = prev.academicYears.find((y) => y.id === payload.academicYearId)
      const studentCode =
        payload.studentCode?.trim() ||
        generateNextStudentCode(prev.students, yearObj?.label ?? '2026-27')

      savedStudent = {
        id: generateId('stu'),
        studentCode,
        fullName: payload.fullName.trim(),
        dob: payload.dob,
        gender: payload.gender,
        studentPhone: payload.studentPhone.trim(),
        parentName: payload.parentName.trim(),
        parentPhone: payload.parentPhone.trim(),
        email: payload.email.trim(),
        address: payload.address.trim(),
        academicYearId: payload.academicYearId,
        standardId: payload.standardId,
        streamId: payload.streamId,
        batchId: payload.batchId,
        compulsorySubjectIds,
        optionalSelections: payload.optionalSelections,
        enrolledSubjectIds,
        admissionDate: payload.admissionDate,
        status: payload.status,
        createdAt: now,
        updatedAt: now,
      }

      return {
        ...prev,
        students: [savedStudent, ...prev.students],
        activityLogs: prependActivity(
          prev.activityLogs,
          'student',
          'New Student Admitted',
          `${savedStudent.fullName} (${savedStudent.studentCode}) registered.`
        ),
      }
    })

    return savedStudent!
  }, [])

  const updateStudentStatus = React.useCallback((studentId: string, status: StudentStatus) => {
    const now = new Date().toISOString()
    setState((prev) => {
      const target = prev.students.find((s) => s.id === studentId)
      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, status, updatedAt: now } : s
        ),
        activityLogs: target
          ? prependActivity(
              prev.activityLogs,
              'student',
              'Student Status Changed',
              `${target.fullName} (${target.studentCode}) marked as ${status}.`
            )
          : prev.activityLogs,
      }
    })
  }, [])

  const saveTeacher = React.useCallback((payload: Omit<Teacher, 'id'> & { id?: string }) => {
    let saved: Teacher | null = null
    setState((prev) => {
      if (payload.id) {
        const existing = prev.teachers.find((t) => t.id === payload.id)
        if (existing) {
          saved = { ...existing, ...payload, id: existing.id }
          return {
            ...prev,
            teachers: prev.teachers.map((t) => (t.id === existing.id ? saved! : t)),
            activityLogs: prependActivity(
              prev.activityLogs,
              'teacher',
              'Teacher Updated',
              `Updated faculty record for ${saved.fullName}.`
            ),
          }
        }
      }
      const nextCodeNum = prev.teachers.length + 1
      saved = {
        ...payload,
        id: generateId('tch'),
        employeeCode: payload.employeeCode || `KCC-T${String(nextCodeNum).padStart(2, '0')}`,
      }
      return {
        ...prev,
        teachers: [...prev.teachers, saved],
        activityLogs: prependActivity(
          prev.activityLogs,
          'teacher',
          'Teacher Added',
          `Added ${saved.fullName} (${saved.employeeCode}).`
        ),
      }
    })
    return saved!
  }, [])

  const saveAttendanceSession = React.useCallback((payload: SaveAttendancePayload) => {
    let isUpdate = false
    const now = new Date().toISOString()

    setState((prev) => {
      const existingSession = prev.attendanceSessions.find(
        (s) =>
          s.batchId === payload.batchId &&
          s.subjectId === payload.subjectId &&
          s.date === payload.date
      )

      let sessionId: string
      let nextSessions: AttendanceSessionLike[]

      if (existingSession) {
        isUpdate = true
        sessionId = existingSession.id
        nextSessions = prev.attendanceSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                topic: payload.topic ?? s.topic,
                teacherId: payload.teacherId ?? s.teacherId,
                isCompleted: true,
                updatedAt: now,
              }
            : s
        )
      } else {
        sessionId = generateId('ses')
        const createdSession = {
          id: sessionId,
          academicYearId: payload.academicYearId,
          standardId: payload.standardId,
          streamId: payload.streamId,
          batchId: payload.batchId,
          subjectId: payload.subjectId,
          date: payload.date,
          topic: payload.topic || '',
          teacherId: payload.teacherId,
          isCompleted: true,
          createdAt: now,
          updatedAt: now,
        }
        nextSessions = [createdSession, ...prev.attendanceSessions]
      }

      // Remove prior records for this session and write fresh deduplicated records
      const remainingRecords = prev.attendanceRecords.filter((r) => r.sessionId !== sessionId)
      const newRecords: AttendanceRecord[] = payload.entries.map((entry) => ({
        id: generateId('att'),
        sessionId,
        studentId: entry.studentId,
        status: entry.status,
        remarks: entry.remarks,
        correctedBy: isUpdate ? payload.correctedBy || 'Admin Staff' : undefined,
        updatedAt: now,
      }))

      const batch = prev.batches.find((b) => b.id === payload.batchId)
      const subject = prev.subjects.find((sub) => sub.id === payload.subjectId)

      return {
        ...prev,
        attendanceSessions: nextSessions,
        attendanceRecords: [...remainingRecords, ...newRecords],
        activityLogs: prependActivity(
          prev.activityLogs,
          'attendance',
          isUpdate ? 'Attendance Corrected' : 'Attendance Recorded',
          `${batch?.code ?? payload.batchId} – ${subject?.code ?? payload.subjectId} on ${payload.date} (${newRecords.length} students).`
        ),
      }
    })

    return { isUpdate }
  }, [])

  const createTest = React.useCallback((payload: Omit<Test, 'id' | 'createdAt'>) => {
    const created: Test = {
      ...payload,
      id: generateId('tst'),
      createdAt: new Date().toISOString(),
    }
    setState((prev) => {
      const batch = prev.batches.find((b) => b.id === created.batchId)
      const sub = prev.subjects.find((s) => s.id === created.subjectId)
      return {
        ...prev,
        tests: [created, ...prev.tests],
        activityLogs: prependActivity(
          prev.activityLogs,
          'test',
          'Test Created',
          `${created.name} (${batch?.code ?? ''} • ${sub?.code ?? ''}, Max ${created.maxMarks}).`
        ),
      }
    })
    return created
  }, [])

  const deleteTest = React.useCallback((testId: string) => {
    setState((prev) => ({
      ...prev,
      tests: prev.tests.filter((t) => t.id !== testId),
      testMarks: prev.testMarks.filter((m) => m.testId !== testId),
    }))
  }, [])

  const saveTestMarks = React.useCallback((payload: SaveMarksPayload) => {
    const now = new Date().toISOString()
    setState((prev) => {
      const test = prev.tests.find((t) => t.id === payload.testId)
      const remaining = prev.testMarks.filter((m) => m.testId !== payload.testId)
      const updatedMarks = payload.entries.map((entry) => ({
        id: generateId('mk'),
        testId: payload.testId,
        studentId: entry.studentId,
        status: entry.status,
        marksObtained: entry.status === 'Evaluated' ? entry.marksObtained : null,
        remarks: entry.remarks,
        updatedAt: now,
      }))

      return {
        ...prev,
        testMarks: [...remaining, ...updatedMarks],
        activityLogs: prependActivity(
          prev.activityLogs,
          'test',
          'Test Marks Saved',
          `Updated marks for "${test?.name ?? payload.testId}" (${updatedMarks.length} students).`
        ),
      }
    })
  }, [])

  const logActivity = React.useCallback(
    (category: ActivityLog['category'], title: string, description: string) => {
      setState((prev) => ({
        ...prev,
        activityLogs: prependActivity(prev.activityLogs, category, title, description),
      }))
    },
    []
  )

  const updateSettings = React.useCallback((partial: Partial<InstituteSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }))
  }, [])

  const resetDemoData = React.useCallback(() => {
    const fresh = dataProvider.resetDemoData()
    setState(fresh)
  }, [])

  const value = React.useMemo<AppStoreValue>(
    () => ({
      state,
      addAcademicYear,
      setActiveAcademicYear,
      addStandard,
      addStream,
      addBatch,
      updateBatch,
      addSubject,
      updateSubject,
      saveBatchSubjectConfig,
      copyBatchSubjectConfig,
      saveStudent,
      updateStudentStatus,
      saveTeacher,
      saveAttendanceSession,
      createTest,
      deleteTest,
      saveTestMarks,
      logActivity,
      updateSettings,
      resetDemoData,
    }),
    [
      state,
      addAcademicYear,
      setActiveAcademicYear,
      addStandard,
      addStream,
      addBatch,
      updateBatch,
      addSubject,
      updateSubject,
      saveBatchSubjectConfig,
      copyBatchSubjectConfig,
      saveStudent,
      updateStudentStatus,
      saveTeacher,
      saveAttendanceSession,
      createTest,
      deleteTest,
      saveTestMarks,
      logActivity,
      updateSettings,
      resetDemoData,
    ]
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

type AttendanceSessionLike = AppState['attendanceSessions'][number]

export function useAppStore() {
  const ctx = React.useContext(AppStoreContext)
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider')
  return ctx
}
