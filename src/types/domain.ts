export type Gender = 'Male' | 'Female' | 'Other'

export type StudentStatus = 'Active' | 'Inactive' | 'On Hold' | 'Completed' | 'Dropped'

export type AttendanceStatus = 'Present' | 'Absent' | 'Leave' | 'Late'

export type TestType =
  | 'Unit Test'
  | 'Weekly Test'
  | 'Chapter Test'
  | 'Term Exam'
  | 'Prelim Exam'

export type MarkEntryStatus = 'Evaluated' | 'Absent' | 'Exempted'

export interface AcademicYear {
  id: string
  label: string
  startDate: string
  endDate: string
  isActive: boolean
}

export interface Standard {
  id: string
  name: string
  order: number
}

export interface Stream {
  id: string
  name: string
  code: string
}

export interface Batch {
  id: string
  academicYearId: string
  standardId: string
  streamId: string
  name: string
  code: string
  timing: string
  capacity: number
  isActive: boolean
}

export interface Subject {
  id: string
  name: string
  code: string
  description?: string
  isActive: boolean
}

export interface OptionalSubjectGroup {
  id: string
  name: string
  subjectIds: string[]
  minSelect: number
  maxSelect: number
}

export interface BatchSubjectConfig {
  id: string
  batchId: string
  compulsorySubjectIds: string[]
  optionalGroups: OptionalSubjectGroup[]
  updatedAt: string
}

export interface Student {
  id: string
  studentCode: string
  fullName: string
  dob: string
  gender: Gender
  studentPhone: string
  parentName: string
  parentPhone: string
  email: string
  address: string
  academicYearId: string
  standardId: string
  streamId: string
  batchId: string
  compulsorySubjectIds: string[]
  optionalSelections: Record<string, string[]>
  enrolledSubjectIds: string[]
  admissionDate: string
  status: StudentStatus
  createdAt: string
  updatedAt: string
}

export interface Teacher {
  id: string
  employeeCode: string
  fullName: string
  phone: string
  email: string
  qualification: string
  subjectIds: string[]
  batchIds: string[]
  joiningDate: string
  status: 'Active' | 'Inactive'
}

export interface AttendanceSession {
  id: string
  academicYearId: string
  standardId: string
  streamId: string
  batchId: string
  subjectId: string
  date: string
  topic?: string
  teacherId?: string
  isCompleted: boolean
  createdAt: string
  updatedAt: string
}

export interface AttendanceRecord {
  id: string
  sessionId: string
  studentId: string
  status: AttendanceStatus
  remarks?: string
  correctedBy?: string
  updatedAt: string
}

export interface Test {
  id: string
  name: string
  academicYearId: string
  standardId: string
  streamId: string
  batchId: string
  subjectId: string
  testDate: string
  maxMarks: number
  passingMarks: number
  testType: TestType
  createdAt: string
}

export interface TestMark {
  id: string
  testId: string
  studentId: string
  status: MarkEntryStatus
  marksObtained: number | null
  remarks: string
  updatedAt: string
}

export interface ActivityLog {
  id: string
  timestamp: string
  category: 'student' | 'attendance' | 'test' | 'academic' | 'report' | 'teacher'
  title: string
  description: string
}

export interface InstituteSettings {
  instituteName: string
  branchName: string
  address: string
  phone: string
  email: string
  lowAttendanceThreshold: number
  passingDefaultPercent: number
  demoMode: boolean
  supabaseConfigured: boolean
}

export interface AppState {
  schemaVersion: number
  academicYears: AcademicYear[]
  standards: Standard[]
  streams: Stream[]
  batches: Batch[]
  subjects: Subject[]
  batchSubjectConfigs: BatchSubjectConfig[]
  students: Student[]
  teachers: Teacher[]
  attendanceSessions: AttendanceSession[]
  attendanceRecords: AttendanceRecord[]
  tests: Test[]
  testMarks: TestMark[]
  activityLogs: ActivityLog[]
  settings: InstituteSettings
}

export type NavSection =
  | 'dashboard'
  | 'students'
  | 'batches'
  | 'subjects'
  | 'attendance'
  | 'tests'
  | 'analytics'
  | 'reports'
  | 'teachers'
  | 'settings'
