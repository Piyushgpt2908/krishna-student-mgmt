import type {
  AppState,
  AttendanceRecord,
  AttendanceSession,
  Batch,
  Student,
  Subject,
  Test,
  TestMark,
} from '@/types/domain'

export interface AttendanceSummary {
  totalSessions: number
  present: number
  late: number
  absent: number
  leave: number
  attended: number // Present + Late
  percentage: number | null
}

export interface SubjectAttendanceSummary extends AttendanceSummary {
  subjectId: string
  subjectName: string
  subjectCode: string
}

export interface EvaluatedMarkDetail {
  test: Test
  mark: TestMark
  subjectName: string
  subjectCode: string
  percentage: number | null
  resultStatus: 'Pass' | 'Fail' | 'Absent' | 'Exempted'
}

export interface SubjectPerformanceSummary {
  subjectId: string
  subjectName: string
  subjectCode: string
  testsTaken: number
  evaluatedCount: number
  absentCount: number
  exemptedCount: number
  totalScored: number
  totalMax: number
  averagePercent: number | null
  highestPercent: number | null
}

export interface StudentAnalytics {
  student: Student
  attendance: AttendanceSummary
  subjectAttendance: SubjectAttendanceSummary[]
  weightedAveragePercent: number | null
  evaluatedTestsCount: number
  passedTestsCount: number
  failedTestsCount: number
  absentTestsCount: number
  exemptedTestsCount: number
  trendDelta: number | null // latest evaluated % - first/previous evaluated %
  trendDirection: 'up' | 'down' | 'flat' | 'insufficient'
  testHistory: EvaluatedMarkDetail[]
  subjectPerformance: SubjectPerformanceSummary[]
}

export function computeAttendanceSummary(
  student: Student,
  sessions: AttendanceSession[],
  records: AttendanceRecord[],
  options?: { subjectId?: string; dateFrom?: string; dateTo?: string }
): AttendanceSummary {
  const sessionMap = new Map<string, AttendanceSession>()
  for (const s of sessions) {
    if (!s.isCompleted) continue
    if (s.batchId !== student.batchId) continue
    if (!student.enrolledSubjectIds.includes(s.subjectId)) continue
    if (options?.subjectId && s.subjectId !== options.subjectId) continue
    if (options?.dateFrom && s.date < options.dateFrom) continue
    if (options?.dateTo && s.date > options.dateTo) continue
    sessionMap.set(s.id, s)
  }

  let present = 0
  let late = 0
  let absent = 0
  let leave = 0
  let totalSessions = 0

  for (const r of records) {
    if (r.studentId !== student.id) continue
    const ses = sessionMap.get(r.sessionId)
    if (!ses) continue
    totalSessions += 1
    if (r.status === 'Present') present += 1
    else if (r.status === 'Late') late += 1
    else if (r.status === 'Absent') absent += 1
    else if (r.status === 'Leave') leave += 1
  }

  const attended = present + late
  const percentage = totalSessions > 0 ? (attended / totalSessions) * 100 : null

  return {
    totalSessions,
    present,
    late,
    absent,
    leave,
    attended,
    percentage,
  }
}

export function computeStudentAnalytics(
  student: Student,
  state: AppState,
  options?: { dateFrom?: string; dateTo?: string }
): StudentAnalytics {
  const subjectMap = new Map<string, Subject>(state.subjects.map((s) => [s.id, s]))

  const attendance = computeAttendanceSummary(
    student,
    state.attendanceSessions,
    state.attendanceRecords,
    options
  )

  const subjectAttendance: SubjectAttendanceSummary[] = student.enrolledSubjectIds
    .map((subId) => {
      const sub = subjectMap.get(subId)
      if (!sub) return null
      const summary = computeAttendanceSummary(
        student,
        state.attendanceSessions,
        state.attendanceRecords,
        { ...options, subjectId: subId }
      )
      return {
        ...summary,
        subjectId: subId,
        subjectName: sub.name,
        subjectCode: sub.code,
      }
    })
    .filter((x): x is SubjectAttendanceSummary => x !== null)

  // Only tests for this student's enrolled subjects and batch (or historical tests where they have marks in enrolled subjects)
  const testMap = new Map<string, Test>(state.tests.map((t) => [t.id, t]))
  const testHistory: EvaluatedMarkDetail[] = []

  for (const mark of state.testMarks) {
    if (mark.studentId !== student.id) continue
    const test = testMap.get(mark.testId)
    if (!test) continue
    if (!student.enrolledSubjectIds.includes(test.subjectId)) continue
    if (options?.dateFrom && test.testDate < options.dateFrom) continue
    if (options?.dateTo && test.testDate > options.dateTo) continue

    const sub = subjectMap.get(test.subjectId)
    const subjectName = sub?.name ?? test.subjectId
    const subjectCode = sub?.code ?? 'SUB'

    let percentage: number | null = null
    let resultStatus: EvaluatedMarkDetail['resultStatus'] = 'Absent'

    if (mark.status === 'Evaluated' && mark.marksObtained !== null) {
      percentage = test.maxMarks > 0 ? (mark.marksObtained / test.maxMarks) * 100 : 0
      resultStatus = mark.marksObtained >= test.passingMarks ? 'Pass' : 'Fail'
    } else if (mark.status === 'Exempted') {
      resultStatus = 'Exempted'
    } else {
      resultStatus = 'Absent'
    }

    testHistory.push({
      test,
      mark,
      subjectName,
      subjectCode,
      percentage,
      resultStatus,
    })
  }

  testHistory.sort((a, b) => a.test.testDate.localeCompare(b.test.testDate))

  let totalScored = 0
  let totalMax = 0
  let evaluatedTestsCount = 0
  let passedTestsCount = 0
  let failedTestsCount = 0
  let absentTestsCount = 0
  let exemptedTestsCount = 0

  for (const item of testHistory) {
    if (item.mark.status === 'Evaluated' && item.mark.marksObtained !== null) {
      evaluatedTestsCount += 1
      totalScored += item.mark.marksObtained
      totalMax += item.test.maxMarks
      if (item.resultStatus === 'Pass') passedTestsCount += 1
      else failedTestsCount += 1
    } else if (item.mark.status === 'Absent') {
      absentTestsCount += 1
    } else if (item.mark.status === 'Exempted') {
      exemptedTestsCount += 1
    }
  }

  const weightedAveragePercent = totalMax > 0 ? (totalScored / totalMax) * 100 : null

  const evaluatedPercents = testHistory
    .filter((t) => t.percentage !== null)
    .map((t) => t.percentage as number)

  let trendDelta: number | null = null
  let trendDirection: StudentAnalytics['trendDirection'] = 'insufficient'
  if (evaluatedPercents.length >= 2) {
    const prev = evaluatedPercents[evaluatedPercents.length - 2]
    const latest = evaluatedPercents[evaluatedPercents.length - 1]
    trendDelta = latest - prev
    if (trendDelta > 1) trendDirection = 'up'
    else if (trendDelta < -1) trendDirection = 'down'
    else trendDirection = 'flat'
  }

  const subjectPerformance: SubjectPerformanceSummary[] = student.enrolledSubjectIds
    .map((subId) => {
      const sub = subjectMap.get(subId)
      if (!sub) return null
      const subTests = testHistory.filter((t) => t.test.subjectId === subId)
      let sScored = 0
      let sMax = 0
      let evalCnt = 0
      let absCnt = 0
      let exmCnt = 0
      let highest: number | null = null

      for (const item of subTests) {
        if (item.mark.status === 'Evaluated' && item.mark.marksObtained !== null && item.percentage !== null) {
          evalCnt += 1
          sScored += item.mark.marksObtained
          sMax += item.test.maxMarks
          highest = highest === null ? item.percentage : Math.max(highest, item.percentage)
        } else if (item.mark.status === 'Absent') {
          absCnt += 1
        } else if (item.mark.status === 'Exempted') {
          exmCnt += 1
        }
      }

      return {
        subjectId: subId,
        subjectName: sub.name,
        subjectCode: sub.code,
        testsTaken: subTests.length,
        evaluatedCount: evalCnt,
        absentCount: absCnt,
        exemptedCount: exmCnt,
        totalScored: sScored,
        totalMax: sMax,
        averagePercent: sMax > 0 ? (sScored / sMax) * 100 : null,
        highestPercent: highest,
      }
    })
    .filter((x): x is SubjectPerformanceSummary => x !== null)

  return {
    student,
    attendance,
    subjectAttendance,
    weightedAveragePercent,
    evaluatedTestsCount,
    passedTestsCount,
    failedTestsCount,
    absentTestsCount,
    exemptedTestsCount,
    trendDelta,
    trendDirection,
    testHistory,
    subjectPerformance,
  }
}

export interface BatchAnalytics {
  batch: Batch
  batchLabel: string
  activeStudents: number
  averageAttendancePercent: number | null
  averageAcademicPercent: number | null
  testsConducted: number
  sessionsConducted: number
  studentsRequiringAttention: number
}

export function getBatchDisplayName(batch: Batch, state: AppState): string {
  const std = state.standards.find((s) => s.id === batch.standardId)?.name ?? ''
  const str = state.streams.find((s) => s.id === batch.streamId)?.name ?? ''
  return `${std} ${str} – ${batch.name}`.trim()
}

export function computeBatchAnalytics(batch: Batch, state: AppState): BatchAnalytics {
  const activeStudents = state.students.filter(
    (s) => s.batchId === batch.id && s.status === 'Active'
  )

  const studentStats = activeStudents.map((s) => computeStudentAnalytics(s, state))

  const attPercents = studentStats
    .map((st) => st.attendance.percentage)
    .filter((p): p is number => p !== null)
  const averageAttendancePercent =
    attPercents.length > 0 ? attPercents.reduce((a, b) => a + b, 0) / attPercents.length : null

  const acadPercents = studentStats
    .map((st) => st.weightedAveragePercent)
    .filter((p): p is number => p !== null)
  const averageAcademicPercent =
    acadPercents.length > 0 ? acadPercents.reduce((a, b) => a + b, 0) / acadPercents.length : null

  const threshold = state.settings.lowAttendanceThreshold
  const passThreshold = state.settings.passingDefaultPercent

  const studentsRequiringAttention = studentStats.filter((st) => {
    const lowAtt = st.attendance.percentage !== null && st.attendance.percentage < threshold
    const lowAcad = st.weightedAveragePercent !== null && st.weightedAveragePercent < passThreshold + 10
    return lowAtt || lowAcad
  }).length

  const today = new Date().toISOString().slice(0, 10)
  const testsConducted = state.tests.filter(
    (t) => t.batchId === batch.id && (t.testDate <= today || state.testMarks.some((m) => m.testId === t.id))
  ).length

  const sessionsConducted = state.attendanceSessions.filter(
    (ses) => ses.batchId === batch.id && ses.isCompleted
  ).length

  return {
    batch,
    batchLabel: getBatchDisplayName(batch, state),
    activeStudents: activeStudents.length,
    averageAttendancePercent,
    averageAcademicPercent,
    testsConducted,
    sessionsConducted,
    studentsRequiringAttention,
  }
}

export function generateNextStudentCode(students: Student[], yearLabel: string): string {
  const yr = yearLabel.slice(0, 4) || String(new Date().getFullYear())
  const prefix = `KCC-${yr}-`
  let maxNum = 0
  for (const s of students) {
    if (s.studentCode.startsWith(prefix)) {
      const tail = Number.parseInt(s.studentCode.slice(prefix.length), 10)
      if (!Number.isNaN(tail) && tail > maxNum) maxNum = tail
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`
}
