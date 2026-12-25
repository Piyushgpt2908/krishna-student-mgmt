import { createSeedState } from '@/data/seed'
import type { AppState } from '@/types/domain'

const STORAGE_KEY = 'kcc_sms_demo_state_v1'

/**
 * Supabase-ready DataProvider abstraction.
 * In demo mode, LocalStorageDataProvider persists all entities locally.
 * To connect Supabase later, implement SupabaseDataProvider with the same interface
 * backed by @supabase/supabase-js tables matching AppState collections.
 */
export interface DataProvider {
  readonly mode: 'localStorage' | 'supabase'
  loadState(): AppState
  saveState(state: AppState): void
  resetDemoData(): AppState
}

class LocalStorageDataProvider implements DataProvider {
  readonly mode = 'localStorage' as const

  loadState(): AppState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        const seeded = createSeedState()
        this.saveState(seeded)
        return seeded
      }
      const parsed = JSON.parse(raw) as Partial<AppState>
      if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.students)) {
        const seeded = createSeedState()
        this.saveState(seeded)
        return seeded
      }
      return parsed as AppState
    } catch {
      const seeded = createSeedState()
      this.saveState(seeded)
      return seeded
    }
  }

  saveState(state: AppState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error('Failed to persist state to localStorage:', error)
    }
  }

  resetDemoData(): AppState {
    const seeded = createSeedState()
    this.saveState(seeded)
    return seeded
  }
}

export const dataProvider: DataProvider = new LocalStorageDataProvider()

/**
 * Reference Supabase table mapping for future backend integration:
 * - academic_years (AcademicYear)
 * - standards (Standard)
 * - streams (Stream)
 * - batches (Batch)
 * - subjects (Subject)
 * - batch_subject_configs & optional_subject_groups (BatchSubjectConfig)
 * - students & student_subject_enrollments (Student)
 * - teachers (Teacher)
 * - attendance_sessions & attendance_records (AttendanceSession, AttendanceRecord)
 * - tests & test_marks (Test, TestMark)
 * - activity_logs (ActivityLog)
 * - institute_settings (InstituteSettings)
 */
export const SUPABASE_TABLE_MAP = {
  academicYears: 'academic_years',
  standards: 'standards',
  streams: 'streams',
  batches: 'batches',
  subjects: 'subjects',
  batchSubjectConfigs: 'batch_subject_configs',
  students: 'students',
  teachers: 'teachers',
  attendanceSessions: 'attendance_sessions',
  attendanceRecords: 'attendance_records',
  tests: 'tests',
  testMarks: 'test_marks',
  activityLogs: 'activity_logs',
  settings: 'institute_settings',
} as const
