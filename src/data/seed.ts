import type {
  AcademicYear,
  ActivityLog,
  AppState,
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  Batch,
  BatchSubjectConfig,
  Standard,
  Stream,
  Student,
  Subject,
  Teacher,
  Test,
  TestMark,
} from '@/types/domain'

const academicYears: AcademicYear[] = [
  {
    id: 'ay_2026_27',
    label: '2026-27',
    startDate: '2026-06-15',
    endDate: '2027-04-30',
    isActive: true,
  },
  {
    id: 'ay_2025_26',
    label: '2025-26',
    startDate: '2025-06-15',
    endDate: '2026-04-30',
    isActive: false,
  },
]

const standards: Standard[] = [
  { id: 'std_11', name: '11th', order: 1 },
  { id: 'std_12', name: '12th', order: 2 },
]

const streams: Stream[] = [
  { id: 'str_com', name: 'Commerce', code: 'COM' },
  { id: 'str_sci', name: 'Science', code: 'SCI' },
]

const batches: Batch[] = [
  {
    id: 'bat_11_com_m',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    name: 'Morning Batch',
    code: '11COM-M',
    timing: '07:30 AM – 10:30 AM',
    capacity: 45,
    isActive: true,
  },
  {
    id: 'bat_11_com_e',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    name: 'Evening Batch',
    code: '11COM-E',
    timing: '04:00 PM – 07:00 PM',
    capacity: 45,
    isActive: true,
  },
  {
    id: 'bat_12_com_m',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_com',
    name: 'Morning Batch',
    code: '12COM-M',
    timing: '07:15 AM – 10:15 AM',
    capacity: 45,
    isActive: true,
  },
  {
    id: 'bat_12_com_e',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_com',
    name: 'Evening Batch',
    code: '12COM-E',
    timing: '04:15 PM – 07:15 PM',
    capacity: 45,
    isActive: true,
  },
  {
    id: 'bat_11_sci_m',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_sci',
    name: 'Morning Batch',
    code: '11SCI-M',
    timing: '07:00 AM – 10:30 AM',
    capacity: 40,
    isActive: true,
  },
  {
    id: 'bat_11_sci_e',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_sci',
    name: 'Evening Batch',
    code: '11SCI-E',
    timing: '04:00 PM – 07:30 PM',
    capacity: 40,
    isActive: true,
  },
  {
    id: 'bat_12_sci_m',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_sci',
    name: 'Morning Batch',
    code: '12SCI-M',
    timing: '06:45 AM – 10:15 AM',
    capacity: 40,
    isActive: true,
  },
  {
    id: 'bat_12_sci_e',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_sci',
    name: 'Evening Batch',
    code: '12SCI-E',
    timing: '04:30 PM – 08:00 PM',
    capacity: 40,
    isActive: true,
  },
]

const subjects: Subject[] = [
  { id: 'sub_bk', name: 'Book Keeping & Accountancy', code: 'BK', description: 'Financial accounting & ledger systems', isActive: true },
  { id: 'sub_eco', name: 'Economics', code: 'ECO', description: 'Micro and macro economic theory', isActive: true },
  { id: 'sub_ocm', name: 'Organisation of Commerce & Mgmt', code: 'OCM', description: 'Business principles and management', isActive: true },
  { id: 'sub_eng', name: 'English', code: 'ENG', description: 'Prose, poetry, and composition', isActive: true },
  { id: 'sub_sp', name: 'Secretarial Practice', code: 'SP', description: 'Corporate secretarial law and correspondence', isActive: true },
  { id: 'sub_math_c', name: 'Mathematics & Statistics (Com)', code: 'MATH-C', description: 'Commerce mathematics & statistical methods', isActive: true },
  { id: 'sub_mar', name: 'Marathi', code: 'MAR', description: 'Second language Marathi', isActive: true },
  { id: 'sub_hin', name: 'Hindi', code: 'HIN', description: 'Second language Hindi', isActive: true },
  { id: 'sub_it', name: 'Information Technology', code: 'IT', description: 'Web, database, and enterprise IT', isActive: true },
  { id: 'sub_phy', name: 'Physics', code: 'PHY', description: 'Mechanics, optics, electrodynamics', isActive: true },
  { id: 'sub_chem', name: 'Chemistry', code: 'CHEM', description: 'Physical, organic & inorganic chemistry', isActive: true },
  { id: 'sub_math_s', name: 'Mathematics (Sci)', code: 'MATH-S', description: 'Calculus, vectors, and algebra', isActive: true },
  { id: 'sub_bio', name: 'Biology', code: 'BIO', description: 'Botany and zoology', isActive: true },
  { id: 'sub_cs', name: 'Computer Science', code: 'CS', description: 'C++, data structures & digital logic', isActive: true },
]

const batchSubjectConfigs: BatchSubjectConfig[] = [
  // 11th Commerce Morning & Evening
  {
    id: 'cfg_11_com_m',
    batchId: 'bat_11_com_m',
    compulsorySubjectIds: ['sub_bk', 'sub_eco', 'sub_ocm', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_11cm_1', name: 'Optional Group 1 (Core Elective)', subjectIds: ['sub_sp', 'sub_math_c'], minSelect: 1, maxSelect: 1 },
      { id: 'grp_11cm_2', name: 'Optional Group 2 (Language)', subjectIds: ['sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  {
    id: 'cfg_11_com_e',
    batchId: 'bat_11_com_e',
    compulsorySubjectIds: ['sub_bk', 'sub_eco', 'sub_ocm', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_11ce_1', name: 'Optional Group 1 (Core Elective)', subjectIds: ['sub_sp', 'sub_math_c'], minSelect: 1, maxSelect: 1 },
      { id: 'grp_11ce_2', name: 'Optional Group 2 (Language)', subjectIds: ['sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  // 12th Commerce Morning & Evening (includes IT in Language/Tech elective to demonstrate batch-specific flexibility)
  {
    id: 'cfg_12_com_m',
    batchId: 'bat_12_com_m',
    compulsorySubjectIds: ['sub_bk', 'sub_eco', 'sub_ocm', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_12cm_1', name: 'Optional Group 1 (Core Elective)', subjectIds: ['sub_sp', 'sub_math_c'], minSelect: 1, maxSelect: 1 },
      { id: 'grp_12cm_2', name: 'Optional Group 2 (Language / IT)', subjectIds: ['sub_mar', 'sub_hin', 'sub_it'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  {
    id: 'cfg_12_com_e',
    batchId: 'bat_12_com_e',
    compulsorySubjectIds: ['sub_bk', 'sub_eco', 'sub_ocm', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_12ce_1', name: 'Optional Group 1 (Core Elective)', subjectIds: ['sub_sp', 'sub_math_c'], minSelect: 1, maxSelect: 1 },
      { id: 'grp_12ce_2', name: 'Optional Group 2 (Language)', subjectIds: ['sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  // 11th Science Morning & Evening
  {
    id: 'cfg_11_sci_m',
    batchId: 'bat_11_sci_m',
    compulsorySubjectIds: ['sub_phy', 'sub_chem', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_11sm_1', name: 'Optional Group 1 (Math / Bio — PCM, PCB or PCMB)', subjectIds: ['sub_math_s', 'sub_bio'], minSelect: 1, maxSelect: 2 },
      { id: 'grp_11sm_2', name: 'Optional Group 2 (Vocational / Language)', subjectIds: ['sub_cs', 'sub_it', 'sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  {
    id: 'cfg_11_sci_e',
    batchId: 'bat_11_sci_e',
    compulsorySubjectIds: ['sub_phy', 'sub_chem', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_11se_1', name: 'Optional Group 1 (Math / Bio)', subjectIds: ['sub_math_s', 'sub_bio'], minSelect: 1, maxSelect: 2 },
      { id: 'grp_11se_2', name: 'Optional Group 2 (Language / IT)', subjectIds: ['sub_it', 'sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  // 12th Science Morning & Evening
  {
    id: 'cfg_12_sci_m',
    batchId: 'bat_12_sci_m',
    compulsorySubjectIds: ['sub_phy', 'sub_chem', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_12sm_1', name: 'Optional Group 1 (Math / Bio — PCM, PCB or PCMB)', subjectIds: ['sub_math_s', 'sub_bio'], minSelect: 1, maxSelect: 2 },
      { id: 'grp_12sm_2', name: 'Optional Group 2 (Vocational / Language)', subjectIds: ['sub_cs', 'sub_it', 'sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
  {
    id: 'cfg_12_sci_e',
    batchId: 'bat_12_sci_e',
    compulsorySubjectIds: ['sub_phy', 'sub_chem', 'sub_eng'],
    optionalGroups: [
      { id: 'grp_12se_1', name: 'Optional Group 1 (Math / Bio)', subjectIds: ['sub_math_s', 'sub_bio'], minSelect: 1, maxSelect: 2 },
      { id: 'grp_12se_2', name: 'Optional Group 2 (Language / IT)', subjectIds: ['sub_it', 'sub_mar', 'sub_hin'], minSelect: 1, maxSelect: 1 },
    ],
    updatedAt: '2026-06-15T09:00:00Z',
  },
]

const teachers: Teacher[] = [
  {
    id: 'tch_1',
    employeeCode: 'KCC-T01',
    fullName: 'Prof. Rajesh Kulkarni',
    phone: '+91 98200 20101',
    email: 'rajesh.kulkarni@krishnacoaching.demo',
    qualification: 'M.Com, CA Inter',
    subjectIds: ['sub_bk', 'sub_sp'],
    batchIds: ['bat_11_com_m', 'bat_12_com_m', 'bat_12_com_e'],
    joiningDate: '2021-06-01',
    status: 'Active',
  },
  {
    id: 'tch_2',
    employeeCode: 'KCC-T02',
    fullName: 'Prof. Sneha Deshpande',
    phone: '+91 98200 20102',
    email: 'sneha.deshpande@krishnacoaching.demo',
    qualification: 'M.A. Economics, B.Ed',
    subjectIds: ['sub_eco', 'sub_ocm'],
    batchIds: ['bat_11_com_m', 'bat_11_com_e', 'bat_12_com_m', 'bat_12_com_e'],
    joiningDate: '2022-05-15',
    status: 'Active',
  },
  {
    id: 'tch_3',
    employeeCode: 'KCC-T03',
    fullName: 'Prof. Amitabh Sawant',
    phone: '+91 98200 20103',
    email: 'amitabh.sawant@krishnacoaching.demo',
    qualification: 'M.Sc. Physics, SET',
    subjectIds: ['sub_phy'],
    batchIds: ['bat_11_sci_m', 'bat_11_sci_e', 'bat_12_sci_m', 'bat_12_sci_e'],
    joiningDate: '2020-07-01',
    status: 'Active',
  },
  {
    id: 'tch_4',
    employeeCode: 'KCC-T04',
    fullName: 'Dr. Kavita Nair',
    phone: '+91 98200 20104',
    email: 'kavita.nair@krishnacoaching.demo',
    qualification: 'Ph.D. Chemistry',
    subjectIds: ['sub_chem'],
    batchIds: ['bat_11_sci_m', 'bat_11_sci_e', 'bat_12_sci_m', 'bat_12_sci_e'],
    joiningDate: '2021-08-10',
    status: 'Active',
  },
  {
    id: 'tch_5',
    employeeCode: 'KCC-T05',
    fullName: 'Prof. Vikramaditya Joshi',
    phone: '+91 98200 20105',
    email: 'vikram.joshi@krishnacoaching.demo',
    qualification: 'M.Sc. Mathematics',
    subjectIds: ['sub_math_s', 'sub_math_c'],
    batchIds: ['bat_11_sci_m', 'bat_12_sci_m', 'bat_11_com_m', 'bat_12_com_m'],
    joiningDate: '2022-06-01',
    status: 'Active',
  },
  {
    id: 'tch_6',
    employeeCode: 'KCC-T06',
    fullName: 'Prof. Meenal Patwardhan',
    phone: '+91 98200 20106',
    email: 'meenal.patwardhan@krishnacoaching.demo',
    qualification: 'M.Sc. Botany, B.Ed',
    subjectIds: ['sub_bio'],
    batchIds: ['bat_11_sci_m', 'bat_11_sci_e', 'bat_12_sci_m', 'bat_12_sci_e'],
    joiningDate: '2023-06-12',
    status: 'Active',
  },
  {
    id: 'tch_7',
    employeeCode: 'KCC-T07',
    fullName: 'Prof. Harish Iyer',
    phone: '+91 98200 20107',
    email: 'harish.iyer@krishnacoaching.demo',
    qualification: 'M.Sc. Computer Science',
    subjectIds: ['sub_cs', 'sub_it'],
    batchIds: ['bat_11_sci_m', 'bat_12_sci_m', 'bat_12_com_m', 'bat_11_sci_e', 'bat_12_sci_e'],
    joiningDate: '2023-07-01',
    status: 'Active',
  },
  {
    id: 'tch_8',
    employeeCode: 'KCC-T08',
    fullName: 'Prof. Sunanda More',
    phone: '+91 98200 20108',
    email: 'sunanda.more@krishnacoaching.demo',
    qualification: 'M.A. English & Marathi',
    subjectIds: ['sub_eng', 'sub_mar', 'sub_hin'],
    batchIds: ['bat_11_com_m', 'bat_11_com_e', 'bat_12_com_m', 'bat_12_com_e', 'bat_11_sci_m', 'bat_12_sci_m'],
    joiningDate: '2021-06-15',
    status: 'Active',
  },
]

interface SeedStudentInput {
  id: string
  code: string
  name: string
  dob: string
  gender: 'Male' | 'Female'
  phone: string
  parentName: string
  parentPhone: string
  email: string
  address: string
  batchId: string
  optionalSelections: Record<string, string[]>
  admissionDate: string
  status?: 'Active' | 'On Hold'
}

function buildStudent(input: SeedStudentInput): Student {
  const batch = batches.find((b) => b.id === input.batchId)!
  const config = batchSubjectConfigs.find((c) => c.batchId === input.batchId)!
  const optIds = Object.values(input.optionalSelections).flat()
  const enrolledSubjectIds = Array.from(new Set([...config.compulsorySubjectIds, ...optIds]))

  return {
    id: input.id,
    studentCode: input.code,
    fullName: input.name,
    dob: input.dob,
    gender: input.gender,
    studentPhone: input.phone,
    parentName: input.parentName,
    parentPhone: input.parentPhone,
    email: input.email,
    address: input.address,
    academicYearId: batch.academicYearId,
    standardId: batch.standardId,
    streamId: batch.streamId,
    batchId: batch.id,
    compulsorySubjectIds: [...config.compulsorySubjectIds],
    optionalSelections: input.optionalSelections,
    enrolledSubjectIds,
    admissionDate: input.admissionDate,
    status: input.status ?? 'Active',
    createdAt: `${input.admissionDate}T10:00:00Z`,
    updatedAt: `${input.admissionDate}T10:00:00Z`,
  }
}

const seedStudentInputs: SeedStudentInput[] = [
  // 11th Commerce Morning (4)
  {
    id: 'stu_01',
    code: 'KCC-2026-001',
    name: 'Aarav Shinde',
    dob: '2010-03-14',
    gender: 'Male',
    phone: '+91 98200 10001',
    parentName: 'Prakash Shinde',
    parentPhone: '+91 98200 11001',
    email: 'aarav.shinde@demo.local',
    address: 'Tagore Nagar Group 3, Vikhroli East, Mumbai 400083',
    batchId: 'bat_11_com_m',
    optionalSelections: { grp_11cm_1: ['sub_math_c'], grp_11cm_2: ['sub_mar'] },
    admissionDate: '2026-06-18',
  },
  {
    id: 'stu_02',
    code: 'KCC-2026-002',
    name: 'Diya Kulkarni',
    dob: '2010-07-22',
    gender: 'Female',
    phone: '+91 98200 10002',
    parentName: 'Madhuri Kulkarni',
    parentPhone: '+91 98200 11002',
    email: 'diya.kulkarni@demo.local',
    address: 'Kannamwar Nagar II, Vikhroli East, Mumbai 400083',
    batchId: 'bat_11_com_m',
    optionalSelections: { grp_11cm_1: ['sub_sp'], grp_11cm_2: ['sub_hin'] },
    admissionDate: '2026-06-20',
  },
  {
    id: 'stu_03',
    code: 'KCC-2026-003',
    name: 'Rohan Sawant',
    dob: '2010-01-09',
    gender: 'Male',
    phone: '+91 98200 10003',
    parentName: 'Mahesh Sawant',
    parentPhone: '+91 98200 11003',
    email: 'rohan.sawant@demo.local',
    address: 'Surya Nagar, Vikhroli West, Mumbai 400083',
    batchId: 'bat_11_com_m',
    optionalSelections: { grp_11cm_1: ['sub_sp'], grp_11cm_2: ['sub_mar'] },
    admissionDate: '2026-06-22',
  },
  {
    id: 'stu_04',
    code: 'KCC-2026-004',
    name: 'Ananya Verma',
    dob: '2010-09-30',
    gender: 'Female',
    phone: '+91 98200 10004',
    parentName: 'Suresh Verma',
    parentPhone: '+91 98200 11004',
    email: 'ananya.verma@demo.local',
    address: 'Parksite Colony, Vikhroli West, Mumbai 400079',
    batchId: 'bat_11_com_m',
    optionalSelections: { grp_11cm_1: ['sub_math_c'], grp_11cm_2: ['sub_hin'] },
    admissionDate: '2026-07-02',
  },

  // 11th Commerce Evening (3)
  {
    id: 'stu_05',
    code: 'KCC-2026-005',
    name: 'Kabir Patil',
    dob: '2010-05-11',
    gender: 'Male',
    phone: '+91 98200 10005',
    parentName: 'Dinesh Patil',
    parentPhone: '+91 98200 11005',
    email: 'kabir.patil@demo.local',
    address: 'Hariyali Village, Vikhroli East, Mumbai 400083',
    batchId: 'bat_11_com_e',
    optionalSelections: { grp_11ce_1: ['sub_sp'], grp_11ce_2: ['sub_mar'] },
    admissionDate: '2026-06-25',
  },
  {
    id: 'stu_06',
    code: 'KCC-2026-006',
    name: 'Meera Nair',
    dob: '2010-11-18',
    gender: 'Female',
    phone: '+91 98200 10006',
    parentName: 'Ramesh Nair',
    parentPhone: '+91 98200 11006',
    email: 'meera.nair@demo.local',
    address: 'Godrej Hillside Colony, Vikhroli West, Mumbai 400079',
    batchId: 'bat_11_com_e',
    optionalSelections: { grp_11ce_1: ['sub_math_c'], grp_11ce_2: ['sub_hin'] },
    admissionDate: '2026-06-29',
  },
  {
    id: 'stu_07',
    code: 'KCC-2026-007',
    name: 'Siddharth Kadam',
    dob: '2010-04-04',
    gender: 'Male',
    phone: '+91 98200 10007',
    parentName: 'Vijay Kadam',
    parentPhone: '+91 98200 11007',
    email: 'siddharth.kadam@demo.local',
    address: 'Kannamwar Nagar I, Vikhroli East, Mumbai 400083',
    batchId: 'bat_11_com_e',
    optionalSelections: { grp_11ce_1: ['sub_sp'], grp_11ce_2: ['sub_hin'] },
    admissionDate: '2026-07-05',
  },

  // 12th Commerce Morning (4)
  {
    id: 'stu_08',
    code: 'KCC-2026-008',
    name: 'Tanvi Joshi',
    dob: '2009-02-19',
    gender: 'Female',
    phone: '+91 98200 10008',
    parentName: 'Nitin Joshi',
    parentPhone: '+91 98200 11008',
    email: 'tanvi.joshi@demo.local',
    address: 'Tagore Nagar Group 6, Vikhroli East, Mumbai 400083',
    batchId: 'bat_12_com_m',
    optionalSelections: { grp_12cm_1: ['sub_math_c'], grp_12cm_2: ['sub_it'] },
    admissionDate: '2026-06-15',
  },
  {
    id: 'stu_09',
    code: 'KCC-2026-009',
    name: 'Omkar Jadhav',
    dob: '2009-08-27',
    gender: 'Male',
    phone: '+91 98200 10009',
    parentName: 'Santosh Jadhav',
    parentPhone: '+91 98200 11009',
    email: 'omkar.jadhav@demo.local',
    address: 'Kanjurmarg East, Mumbai 400042',
    batchId: 'bat_12_com_m',
    optionalSelections: { grp_12cm_1: ['sub_sp'], grp_12cm_2: ['sub_mar'] },
    admissionDate: '2026-06-16',
  },
  {
    id: 'stu_10',
    code: 'KCC-2026-010',
    name: 'Riya Gupta',
    dob: '2009-06-12',
    gender: 'Female',
    phone: '+91 98200 10010',
    parentName: 'Anil Gupta',
    parentPhone: '+91 98200 11010',
    email: 'riya.gupta@demo.local',
    address: 'LBS Marg, Vikhroli West, Mumbai 400083',
    batchId: 'bat_12_com_m',
    optionalSelections: { grp_12cm_1: ['sub_math_c'], grp_12cm_2: ['sub_hin'] },
    admissionDate: '2026-06-18',
  },
  {
    id: 'stu_11',
    code: 'KCC-2026-011',
    name: 'Pranav More',
    dob: '2009-12-03',
    gender: 'Male',
    phone: '+91 98200 10011',
    parentName: 'Deepak More',
    parentPhone: '+91 98200 11011',
    email: 'pranav.more@demo.local',
    address: 'Pirojshanagar, Vikhroli East, Mumbai 400079',
    batchId: 'bat_12_com_m',
    optionalSelections: { grp_12cm_1: ['sub_sp'], grp_12cm_2: ['sub_it'] },
    admissionDate: '2026-06-21',
  },

  // 12th Commerce Evening (3)
  {
    id: 'stu_12',
    code: 'KCC-2026-012',
    name: 'Neha Rane',
    dob: '2009-04-25',
    gender: 'Female',
    phone: '+91 98200 10012',
    parentName: 'Milind Rane',
    parentPhone: '+91 98200 11012',
    email: 'neha.rane@demo.local',
    address: 'Bhandup West, Mumbai 400078',
    batchId: 'bat_12_com_e',
    optionalSelections: { grp_12ce_1: ['sub_sp'], grp_12ce_2: ['sub_mar'] },
    admissionDate: '2026-06-24',
  },
  {
    id: 'stu_13',
    code: 'KCC-2026-013',
    name: 'Harshvardhan Tiwari',
    dob: '2009-10-15',
    gender: 'Male',
    phone: '+91 98200 10013',
    parentName: 'Rakesh Tiwari',
    parentPhone: '+91 98200 11013',
    email: 'harsh.tiwari@demo.local',
    address: 'Kailash Complex, Vikhroli West, Mumbai 400079',
    batchId: 'bat_12_com_e',
    optionalSelections: { grp_12ce_1: ['sub_math_c'], grp_12ce_2: ['sub_hin'] },
    admissionDate: '2026-06-27',
  },
  {
    id: 'stu_14',
    code: 'KCC-2026-014',
    name: 'Pooja Chavan',
    dob: '2009-01-29',
    gender: 'Female',
    phone: '+91 98200 10014',
    parentName: 'Ganesh Chavan',
    parentPhone: '+91 98200 11014',
    email: 'pooja.chavan@demo.local',
    address: 'Tagore Nagar Group 1, Vikhroli East, Mumbai 400083',
    batchId: 'bat_12_com_e',
    optionalSelections: { grp_12ce_1: ['sub_sp'], grp_12ce_2: ['sub_hin'] },
    admissionDate: '2026-07-08',
  },

  // 11th Science Morning (4)
  {
    id: 'stu_15',
    code: 'KCC-2026-015',
    name: 'Vivaan Deshmukh',
    dob: '2010-06-08',
    gender: 'Male',
    phone: '+91 98200 10015',
    parentName: 'Sanjay Deshmukh',
    parentPhone: '+91 98200 11015',
    email: 'vivaan.deshmukh@demo.local',
    address: 'Godrej Garden Enclave, Vikhroli East, Mumbai 400079',
    batchId: 'bat_11_sci_m',
    optionalSelections: { grp_11sm_1: ['sub_math_s'], grp_11sm_2: ['sub_cs'] },
    admissionDate: '2026-06-17',
  },
  {
    id: 'stu_16',
    code: 'KCC-2026-016',
    name: 'Ishita Menon',
    dob: '2010-08-14',
    gender: 'Female',
    phone: '+91 98200 10016',
    parentName: 'Pradeep Menon',
    parentPhone: '+91 98200 11016',
    email: 'ishita.menon@demo.local',
    address: 'Hiranandani Link Rd, Vikhroli West, Mumbai 400079',
    batchId: 'bat_11_sci_m',
    optionalSelections: { grp_11sm_1: ['sub_bio'], grp_11sm_2: ['sub_it'] },
    admissionDate: '2026-06-19',
  },
  {
    id: 'stu_17',
    code: 'KCC-2026-017',
    name: 'Aditya Gokhale',
    dob: '2010-02-02',
    gender: 'Male',
    phone: '+91 98200 10017',
    parentName: 'Shrikant Gokhale',
    parentPhone: '+91 98200 11017',
    email: 'aditya.gokhale@demo.local',
    address: 'Kannamwar Nagar II, Vikhroli East, Mumbai 400083',
    batchId: 'bat_11_sci_m',
    optionalSelections: { grp_11sm_1: ['sub_math_s', 'sub_bio'], grp_11sm_2: ['sub_mar'] },
    admissionDate: '2026-06-21',
  },
  {
    id: 'stu_18',
    code: 'KCC-2026-018',
    name: 'Sanya Shaikh',
    dob: '2010-10-21',
    gender: 'Female',
    phone: '+91 98200 10018',
    parentName: 'Imran Shaikh',
    parentPhone: '+91 98200 11018',
    email: 'sanya.shaikh@demo.local',
    address: 'Surya Nagar, Vikhroli West, Mumbai 400083',
    batchId: 'bat_11_sci_m',
    optionalSelections: { grp_11sm_1: ['sub_math_s'], grp_11sm_2: ['sub_it'] },
    admissionDate: '2026-07-04',
  },

  // 11th Science Evening (3)
  {
    id: 'stu_19',
    code: 'KCC-2026-019',
    name: 'Yashwant Bhosale',
    dob: '2010-05-30',
    gender: 'Male',
    phone: '+91 98200 10019',
    parentName: 'Vilas Bhosale',
    parentPhone: '+91 98200 11019',
    email: 'yashwant.bhosale@demo.local',
    address: 'Ghatkopar East, Mumbai 400077',
    batchId: 'bat_11_sci_e',
    optionalSelections: { grp_11se_1: ['sub_math_s'], grp_11se_2: ['sub_it'] },
    admissionDate: '2026-06-23',
  },
  {
    id: 'stu_20',
    code: 'KCC-2026-020',
    name: 'Kriti Shetty',
    dob: '2010-07-07',
    gender: 'Female',
    phone: '+91 98200 10020',
    parentName: 'Raghu Shetty',
    parentPhone: '+91 98200 11020',
    email: 'kriti.shetty@demo.local',
    address: 'Kanjurmarg West, Mumbai 400078',
    batchId: 'bat_11_sci_e',
    optionalSelections: { grp_11se_1: ['sub_bio'], grp_11se_2: ['sub_hin'] },
    admissionDate: '2026-06-28',
  },
  {
    id: 'stu_21',
    code: 'KCC-2026-021',
    name: 'Arjun Salvi',
    dob: '2010-12-12',
    gender: 'Male',
    phone: '+91 98200 10021',
    parentName: 'Nandu Salvi',
    parentPhone: '+91 98200 11021',
    email: 'arjun.salvi@demo.local',
    address: 'Tagore Nagar Group 5, Vikhroli East, Mumbai 400083',
    batchId: 'bat_11_sci_e',
    optionalSelections: { grp_11se_1: ['sub_math_s', 'sub_bio'], grp_11se_2: ['sub_mar'] },
    admissionDate: '2026-07-11',
  },

  // 12th Science Morning (4)
  {
    id: 'stu_22',
    code: 'KCC-2026-022',
    name: 'Devika Iyer',
    dob: '2009-03-19',
    gender: 'Female',
    phone: '+91 98200 10022',
    parentName: 'Subramanian Iyer',
    parentPhone: '+91 98200 11022',
    email: 'devika.iyer@demo.local',
    address: 'Powai Vihar, Mumbai 400076',
    batchId: 'bat_12_sci_m',
    optionalSelections: { grp_12sm_1: ['sub_math_s'], grp_12sm_2: ['sub_cs'] },
    admissionDate: '2026-06-15',
  },
  {
    id: 'stu_23',
    code: 'KCC-2026-023',
    name: 'Karan Malhotra',
    dob: '2009-09-01',
    gender: 'Male',
    phone: '+91 98200 10023',
    parentName: 'Vikram Malhotra',
    parentPhone: '+91 98200 11023',
    email: 'karan.malhotra@demo.local',
    address: 'Godrej Platinum, Vikhroli East, Mumbai 400079',
    batchId: 'bat_12_sci_m',
    optionalSelections: { grp_12sm_1: ['sub_math_s'], grp_12sm_2: ['sub_it'] },
    admissionDate: '2026-06-16',
  },
  {
    id: 'stu_24',
    code: 'KCC-2026-024',
    name: 'Shruti Pawar',
    dob: '2009-05-24',
    gender: 'Female',
    phone: '+91 98200 10024',
    parentName: 'Ashok Pawar',
    parentPhone: '+91 98200 11024',
    email: 'shruti.pawar@demo.local',
    address: 'Kannamwar Nagar I, Vikhroli East, Mumbai 400083',
    batchId: 'bat_12_sci_m',
    optionalSelections: { grp_12sm_1: ['sub_bio'], grp_12sm_2: ['sub_mar'] },
    admissionDate: '2026-06-18',
  },
  {
    id: 'stu_25',
    code: 'KCC-2026-025',
    name: 'Nikhil Rao',
    dob: '2009-11-11',
    gender: 'Male',
    phone: '+91 98200 10025',
    parentName: 'Mohan Rao',
    parentPhone: '+91 98200 11025',
    email: 'nikhil.rao@demo.local',
    address: 'Vikroli Parksite, Mumbai 400079',
    batchId: 'bat_12_sci_m',
    optionalSelections: { grp_12sm_1: ['sub_math_s', 'sub_bio'], grp_12sm_2: ['sub_hin'] },
    admissionDate: '2026-06-22',
  },

  // 12th Science Evening (3)
  {
    id: 'stu_26',
    code: 'KCC-2026-026',
    name: 'Aarti Gaikwad',
    dob: '2009-07-03',
    gender: 'Female',
    phone: '+91 98200 10026',
    parentName: 'Baban Gaikwad',
    parentPhone: '+91 98200 11026',
    email: 'aarti.gaikwad@demo.local',
    address: 'Tagore Nagar Group 2, Vikhroli East, Mumbai 400083',
    batchId: 'bat_12_sci_e',
    optionalSelections: { grp_12se_1: ['sub_bio'], grp_12se_2: ['sub_mar'] },
    admissionDate: '2026-06-25',
  },
  {
    id: 'stu_27',
    code: 'KCC-2026-027',
    name: 'Rishabh Kulkarni',
    dob: '2009-02-14',
    gender: 'Male',
    phone: '+91 98200 10027',
    parentName: 'Prashant Kulkarni',
    parentPhone: '+91 98200 11027',
    email: 'rishabh.kulkarni@demo.local',
    address: 'Bhandup East, Mumbai 400042',
    batchId: 'bat_12_sci_e',
    optionalSelections: { grp_12se_1: ['sub_math_s'], grp_12se_2: ['sub_it'] },
    admissionDate: '2026-07-01',
  },
  {
    id: 'stu_28',
    code: 'KCC-2026-028',
    name: 'Swati Kamble',
    dob: '2009-08-09',
    gender: 'Female',
    phone: '+91 98200 10028',
    parentName: 'Dattatray Kamble',
    parentPhone: '+91 98200 11028',
    email: 'swati.kamble@demo.local',
    address: 'Station Road, Vikhroli East, Mumbai 400083',
    batchId: 'bat_12_sci_e',
    optionalSelections: { grp_12se_1: ['sub_math_s'], grp_12se_2: ['sub_hin'] },
    admissionDate: '2026-11-28',
  },
]

const students: Student[] = seedStudentInputs.map(buildStudent)

// Deterministic attendance & marks generation so demo looks realistic, varied, and authentic
const attendanceSessions: AttendanceSession[] = []
const attendanceRecords: AttendanceRecord[] = []

function addAttendanceSession(
  id: string,
  batchId: string,
  subjectId: string,
  date: string,
  topic: string,
  teacherId: string,
  statusMap: Record<string, AttendanceStatus>,
  defaultStatus: AttendanceStatus = 'Present'
) {
  const batch = batches.find((b) => b.id === batchId)!
  attendanceSessions.push({
    id,
    academicYearId: batch.academicYearId,
    standardId: batch.standardId,
    streamId: batch.streamId,
    batchId,
    subjectId,
    date,
    topic,
    teacherId,
    isCompleted: true,
    createdAt: `${date}T11:00:00Z`,
    updatedAt: `${date}T11:00:00Z`,
  })

  const enrolled = students.filter(
    (s) => s.batchId === batchId && s.status === 'Active' && s.enrolledSubjectIds.includes(subjectId)
  )
  enrolled.forEach((stu, idx) => {
    const status = statusMap[stu.id] ?? defaultStatus
    attendanceRecords.push({
      id: `att_${id}_${idx + 1}`,
      sessionId: id,
      studentId: stu.id,
      status,
      updatedAt: `${date}T11:00:00Z`,
    })
  })
}

// 11th Commerce Morning sessions (Nov & Dec 2026 including today 2026-12-05)
addAttendanceSession('ses_01', 'bat_11_com_m', 'sub_bk', '2026-11-04', 'Journal Entries & Subsidiary Books', 'tch_1', { stu_03: 'Absent' })
addAttendanceSession('ses_02', 'bat_11_com_m', 'sub_bk', '2026-11-11', 'Ledger Posting & Balancing', 'tch_1', { stu_03: 'Absent', stu_04: 'Late' })
addAttendanceSession('ses_03', 'bat_11_com_m', 'sub_bk', '2026-11-18', 'Bank Reconciliation Statement', 'tch_1', { stu_03: 'Leave' })
addAttendanceSession('ses_04', 'bat_11_com_m', 'sub_bk', '2026-11-25', 'Trial Balance Practice', 'tch_1', { stu_02: 'Late' })
addAttendanceSession('ses_05', 'bat_11_com_m', 'sub_bk', '2026-12-05', 'Depreciation Accounting', 'tch_1', { stu_03: 'Absent' })

addAttendanceSession('ses_06', 'bat_11_com_m', 'sub_eco', '2026-11-06', 'Basic Concepts in Economics', 'tch_2', { stu_03: 'Absent' })
addAttendanceSession('ses_07', 'bat_11_com_m', 'sub_eco', '2026-11-20', 'Money & Banking Overview', 'tch_2', { stu_04: 'Absent' })
addAttendanceSession('ses_08', 'bat_11_com_m', 'sub_eco', '2026-12-02', 'Partition Values & Quartiles', 'tch_2', { stu_03: 'Late' })

addAttendanceSession('ses_09', 'bat_11_com_m', 'sub_math_c', '2026-11-09', 'Sets & Relations', 'tch_5', {})
addAttendanceSession('ses_10', 'bat_11_com_m', 'sub_math_c', '2026-11-23', 'Logarithms & Sequences', 'tch_5', { stu_04: 'Late' })
addAttendanceSession('ses_11', 'bat_11_com_m', 'sub_sp', '2026-11-12', 'Types of Companies', 'tch_1', { stu_03: 'Absent' })
addAttendanceSession('ses_12', 'bat_11_com_m', 'sub_sp', '2026-11-26', 'Memorandum of Association', 'tch_1', { stu_03: 'Absent' })

// 11th Commerce Evening
addAttendanceSession('ses_13', 'bat_11_com_e', 'sub_bk', '2026-11-07', 'Double Entry System', 'tch_1', { stu_07: 'Absent' })
addAttendanceSession('ses_14', 'bat_11_com_e', 'sub_bk', '2026-11-21', 'Cash Book & Petty Cash', 'tch_1', { stu_07: 'Absent', stu_05: 'Late' })
addAttendanceSession('ses_15', 'bat_11_com_e', 'sub_bk', '2026-12-05', 'Rectification of Errors', 'tch_1', { stu_07: 'Leave' })
addAttendanceSession('ses_16', 'bat_11_com_e', 'sub_eco', '2026-11-14', 'Economic Policy of India', 'tch_2', { stu_07: 'Absent' })

// 12th Commerce Morning & Evening
addAttendanceSession('ses_17', 'bat_12_com_m', 'sub_bk', '2026-11-05', 'Partnership Final Accounts', 'tch_1', { stu_09: 'Late' })
addAttendanceSession('ses_18', 'bat_12_com_m', 'sub_bk', '2026-11-19', 'Admission of a Partner', 'tch_1', { stu_11: 'Absent' })
addAttendanceSession('ses_19', 'bat_12_com_m', 'sub_bk', '2026-12-05', 'Dissolution of Partnership Firm', 'tch_1', {})
addAttendanceSession('ses_20', 'bat_12_com_m', 'sub_eco', '2026-11-13', 'Law of Demand & Elasticity', 'tch_2', { stu_09: 'Absent' })
addAttendanceSession('ses_21', 'bat_12_com_m', 'sub_eco', '2026-11-27', 'National Income Accounting', 'tch_2', {})

addAttendanceSession('ses_22', 'bat_12_com_e', 'sub_bk', '2026-11-10', 'Not-for-Profit Concerns', 'tch_1', { stu_14: 'Absent' })
addAttendanceSession('ses_23', 'bat_12_com_e', 'sub_bk', '2026-11-24', 'Bills of Exchange', 'tch_1', { stu_14: 'Absent', stu_13: 'Late' })
addAttendanceSession('ses_24', 'bat_12_com_e', 'sub_eco', '2026-12-01', 'Public Finance in India', 'tch_2', { stu_14: 'Absent' })

// 11th Science Morning & Evening
addAttendanceSession('ses_25', 'bat_11_sci_m', 'sub_phy', '2026-11-04', 'Laws of Motion & Friction', 'tch_3', { stu_18: 'Late' })
addAttendanceSession('ses_26', 'bat_11_sci_m', 'sub_phy', '2026-11-18', 'Gravitation & Escape Velocity', 'tch_3', {})
addAttendanceSession('ses_27', 'bat_11_sci_m', 'sub_phy', '2026-12-05', 'Thermal Properties of Matter', 'tch_3', { stu_17: 'Late' })
addAttendanceSession('ses_28', 'bat_11_sci_m', 'sub_chem', '2026-11-11', 'Structure of Atom', 'tch_4', { stu_18: 'Absent' })
addAttendanceSession('ses_29', 'bat_11_sci_m', 'sub_math_s', '2026-11-16', 'Trigonometric Functions', 'tch_5', {})
addAttendanceSession('ses_30', 'bat_11_sci_m', 'sub_bio', '2026-11-22', 'Cell Structure & Organelles', 'tch_6', {})

addAttendanceSession('ses_31', 'bat_11_sci_e', 'sub_phy', '2026-11-08', 'Vectors & Motion in a Plane', 'tch_3', { stu_21: 'Absent' })
addAttendanceSession('ses_32', 'bat_11_sci_e', 'sub_chem', '2026-11-22', 'Chemical Bonding', 'tch_4', { stu_21: 'Absent', stu_19: 'Late' })
addAttendanceSession('ses_33', 'bat_11_sci_e', 'sub_phy', '2026-12-03', 'Work, Energy & Power', 'tch_3', { stu_21: 'Absent' })

// 12th Science Morning & Evening
addAttendanceSession('ses_34', 'bat_12_sci_m', 'sub_phy', '2026-11-05', 'Rotational Dynamics', 'tch_3', { stu_23: 'Late' })
addAttendanceSession('ses_35', 'bat_12_sci_m', 'sub_phy', '2026-11-19', 'Electrostatics & Gauss Law', 'tch_3', { stu_25: 'Absent' })
addAttendanceSession('ses_36', 'bat_12_sci_m', 'sub_phy', '2026-12-05', 'Current Electricity & Kirchhoff', 'tch_3', {})
addAttendanceSession('ses_37', 'bat_12_sci_m', 'sub_chem', '2026-11-12', 'Chemical Kinetics', 'tch_4', {})
addAttendanceSession('ses_38', 'bat_12_sci_m', 'sub_math_s', '2026-11-26', 'Definite Integration', 'tch_5', { stu_23: 'Absent' })
addAttendanceSession('ses_39', 'bat_12_sci_m', 'sub_bio', '2026-11-28', 'Molecular Basis of Inheritance', 'tch_6', {})

addAttendanceSession('ses_40', 'bat_12_sci_e', 'sub_phy', '2026-11-09', 'Wave Optics', 'tch_3', { stu_27: 'Absent' })
addAttendanceSession('ses_41', 'bat_12_sci_e', 'sub_chem', '2026-11-23', 'Coordination Compounds', 'tch_4', { stu_27: 'Absent', stu_28: 'Late' })
addAttendanceSession('ses_42', 'bat_12_sci_e', 'sub_phy', '2026-12-04', 'Dual Nature of Radiation', 'tch_3', { stu_27: 'Leave' })

// Tests & Marks
const tests: Test[] = [
  // 11th Commerce Morning
  {
    id: 'tst_01',
    name: 'Unit Test 1 – Accounting Basics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    batchId: 'bat_11_com_m',
    subjectId: 'sub_bk',
    testDate: '2026-10-18',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Unit Test',
    createdAt: '2026-10-12T09:00:00Z',
  },
  {
    id: 'tst_02',
    name: 'Chapter Test – Ledger & BRS',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    batchId: 'bat_11_com_m',
    subjectId: 'sub_bk',
    testDate: '2026-11-15',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Chapter Test',
    createdAt: '2026-11-10T09:00:00Z',
  },
  {
    id: 'tst_03',
    name: 'Term Exam – Economics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    batchId: 'bat_11_com_m',
    subjectId: 'sub_eco',
    testDate: '2026-11-24',
    maxMarks: 80,
    passingMarks: 28,
    testType: 'Term Exam',
    createdAt: '2026-11-18T09:00:00Z',
  },
  {
    id: 'tst_04',
    name: 'Weekly Test – Commerce Maths',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    batchId: 'bat_11_com_m',
    subjectId: 'sub_math_c',
    testDate: '2026-11-29',
    maxMarks: 40,
    passingMarks: 14,
    testType: 'Weekly Test',
    createdAt: '2026-11-25T09:00:00Z',
  },
  // 11th Commerce Evening
  {
    id: 'tst_05',
    name: 'Unit Test 1 – Book Keeping',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_com',
    batchId: 'bat_11_com_e',
    subjectId: 'sub_bk',
    testDate: '2026-11-16',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Unit Test',
    createdAt: '2026-11-10T09:00:00Z',
  },
  // 12th Commerce Morning
  {
    id: 'tst_06',
    name: 'Prelim I – Partnership Accounts',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_com',
    batchId: 'bat_12_com_m',
    subjectId: 'sub_bk',
    testDate: '2026-11-10',
    maxMarks: 80,
    passingMarks: 28,
    testType: 'Prelim Exam',
    createdAt: '2026-11-02T09:00:00Z',
  },
  {
    id: 'tst_07',
    name: 'Prelim I – Economics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_com',
    batchId: 'bat_12_com_m',
    subjectId: 'sub_eco',
    testDate: '2026-11-26',
    maxMarks: 80,
    passingMarks: 28,
    testType: 'Prelim Exam',
    createdAt: '2026-11-18T09:00:00Z',
  },
  // 12th Commerce Evening
  {
    id: 'tst_08',
    name: 'Chapter Test – Bills of Exchange',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_com',
    batchId: 'bat_12_com_e',
    subjectId: 'sub_bk',
    testDate: '2026-11-28',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Chapter Test',
    createdAt: '2026-11-20T09:00:00Z',
  },
  // 11th Science Morning
  {
    id: 'tst_09',
    name: 'Unit Test 1 – Mechanics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_sci',
    batchId: 'bat_11_sci_m',
    subjectId: 'sub_phy',
    testDate: '2026-10-25',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Unit Test',
    createdAt: '2026-10-20T09:00:00Z',
  },
  {
    id: 'tst_10',
    name: 'Term Exam – Physics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_sci',
    batchId: 'bat_11_sci_m',
    subjectId: 'sub_phy',
    testDate: '2026-11-22',
    maxMarks: 70,
    passingMarks: 25,
    testType: 'Term Exam',
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'tst_11',
    name: 'Chapter Test – Atomic Structure',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_sci',
    batchId: 'bat_11_sci_m',
    subjectId: 'sub_chem',
    testDate: '2026-11-30',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Chapter Test',
    createdAt: '2026-11-24T09:00:00Z',
  },
  // 11th Science Evening
  {
    id: 'tst_12',
    name: 'Weekly Test – Chemical Bonding',
    academicYearId: 'ay_2026_27',
    standardId: 'std_11',
    streamId: 'str_sci',
    batchId: 'bat_11_sci_e',
    subjectId: 'sub_chem',
    testDate: '2026-11-25',
    maxMarks: 40,
    passingMarks: 14,
    testType: 'Weekly Test',
    createdAt: '2026-11-20T09:00:00Z',
  },
  // 12th Science Morning
  {
    id: 'tst_13',
    name: 'Prelim I – Rotational & Electrostatics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_sci',
    batchId: 'bat_12_sci_m',
    subjectId: 'sub_phy',
    testDate: '2026-11-14',
    maxMarks: 70,
    passingMarks: 25,
    testType: 'Prelim Exam',
    createdAt: '2026-11-08T09:00:00Z',
  },
  {
    id: 'tst_14',
    name: 'Prelim I – Calculus & Integration',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_sci',
    batchId: 'bat_12_sci_m',
    subjectId: 'sub_math_s',
    testDate: '2026-11-27',
    maxMarks: 80,
    passingMarks: 28,
    testType: 'Prelim Exam',
    createdAt: '2026-11-20T09:00:00Z',
  },
  // 12th Science Evening
  {
    id: 'tst_15',
    name: 'Chapter Test – Wave Optics',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_sci',
    batchId: 'bat_12_sci_e',
    subjectId: 'sub_phy',
    testDate: '2026-11-29',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'Chapter Test',
    createdAt: '2026-11-22T09:00:00Z',
  },
  // Upcoming scheduled tests (Dec 2026)
  {
    id: 'tst_16',
    name: 'Prelim II – Full Syllabus Accounting',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_com',
    batchId: 'bat_12_com_m',
    subjectId: 'sub_bk',
    testDate: '2026-12-12',
    maxMarks: 80,
    passingMarks: 28,
    testType: 'Prelim Exam',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'tst_17',
    name: 'Prelim II – Physics Board Pattern',
    academicYearId: 'ay_2026_27',
    standardId: 'std_12',
    streamId: 'str_sci',
    batchId: 'bat_12_sci_m',
    subjectId: 'sub_phy',
    testDate: '2026-12-14',
    maxMarks: 70,
    passingMarks: 25,
    testType: 'Prelim Exam',
    createdAt: '2026-12-02T09:00:00Z',
  },
]

const testMarks: TestMark[] = [
  // tst_01 (11 Com M BK /50)
  { id: 'mk_01', testId: 'tst_01', studentId: 'stu_01', status: 'Evaluated', marksObtained: 41, remarks: 'Strong journal accuracy', updatedAt: '2026-10-20T12:00:00Z' },
  { id: 'mk_02', testId: 'tst_01', studentId: 'stu_02', status: 'Evaluated', marksObtained: 44, remarks: 'Neat presentation', updatedAt: '2026-10-20T12:00:00Z' },
  { id: 'mk_03', testId: 'tst_01', studentId: 'stu_03', status: 'Evaluated', marksObtained: 15, remarks: 'Needs revision on Golden Rules', updatedAt: '2026-10-20T12:00:00Z' },
  { id: 'mk_04', testId: 'tst_01', studentId: 'stu_04', status: 'Evaluated', marksObtained: 36, remarks: 'Good start', updatedAt: '2026-10-20T12:00:00Z' },

  // tst_02 (11 Com M BK /50)
  { id: 'mk_05', testId: 'tst_02', studentId: 'stu_01', status: 'Evaluated', marksObtained: 45, remarks: 'Consistent improvement', updatedAt: '2026-11-17T12:00:00Z' },
  { id: 'mk_06', testId: 'tst_02', studentId: 'stu_02', status: 'Evaluated', marksObtained: 47, remarks: 'Top scorer in batch', updatedAt: '2026-11-17T12:00:00Z' },
  { id: 'mk_07', testId: 'tst_02', studentId: 'stu_03', status: 'Absent', marksObtained: null, remarks: 'Absent without prior intimation', updatedAt: '2026-11-17T12:00:00Z' },
  { id: 'mk_08', testId: 'tst_02', studentId: 'stu_04', status: 'Evaluated', marksObtained: 39, remarks: 'Improved BRS sums', updatedAt: '2026-11-17T12:00:00Z' },

  // tst_03 (11 Com M ECO /80)
  { id: 'mk_09', testId: 'tst_03', studentId: 'stu_01', status: 'Evaluated', marksObtained: 68, remarks: 'Clear diagrams and examples', updatedAt: '2026-11-26T12:00:00Z' },
  { id: 'mk_10', testId: 'tst_03', studentId: 'stu_02', status: 'Evaluated', marksObtained: 71, remarks: 'Excellent conceptual clarity', updatedAt: '2026-11-26T12:00:00Z' },
  { id: 'mk_11', testId: 'tst_03', studentId: 'stu_03', status: 'Evaluated', marksObtained: 26, remarks: 'Below passing mark; attend remedial', updatedAt: '2026-11-26T12:00:00Z' },
  { id: 'mk_12', testId: 'tst_03', studentId: 'stu_04', status: 'Evaluated', marksObtained: 61, remarks: 'Steady progress', updatedAt: '2026-11-26T12:00:00Z' },

  // tst_04 (11 Com M MATH-C /40 - only stu_01 and stu_04!)
  { id: 'mk_13', testId: 'tst_04', studentId: 'stu_01', status: 'Evaluated', marksObtained: 36, remarks: 'Accurate calculations', updatedAt: '2026-12-01T12:00:00Z' },
  { id: 'mk_14', testId: 'tst_04', studentId: 'stu_04', status: 'Evaluated', marksObtained: 31, remarks: 'Good attempt on sequences', updatedAt: '2026-12-01T12:00:00Z' },

  // tst_05 (11 Com E BK /50)
  { id: 'mk_15', testId: 'tst_05', studentId: 'stu_05', status: 'Evaluated', marksObtained: 38, remarks: 'Good balance sheet format', updatedAt: '2026-11-18T12:00:00Z' },
  { id: 'mk_16', testId: 'tst_05', studentId: 'stu_06', status: 'Evaluated', marksObtained: 43, remarks: 'Very good conceptual grip', updatedAt: '2026-11-18T12:00:00Z' },
  { id: 'mk_17', testId: 'tst_05', studentId: 'stu_07', status: 'Evaluated', marksObtained: 19, remarks: 'Just passed; practice daily sums', updatedAt: '2026-11-18T12:00:00Z' },

  // tst_06 (12 Com M BK /80)
  { id: 'mk_18', testId: 'tst_06', studentId: 'stu_08', status: 'Evaluated', marksObtained: 74, remarks: 'Outstanding tally & working notes', updatedAt: '2026-11-12T12:00:00Z' },
  { id: 'mk_19', testId: 'tst_06', studentId: 'stu_09', status: 'Evaluated', marksObtained: 58, remarks: 'Watch goodwill adjustments', updatedAt: '2026-11-12T12:00:00Z' },
  { id: 'mk_20', testId: 'tst_06', studentId: 'stu_10', status: 'Evaluated', marksObtained: 69, remarks: 'Very strong performance', updatedAt: '2026-11-12T12:00:00Z' },
  { id: 'mk_21', testId: 'tst_06', studentId: 'stu_11', status: 'Exempted', marksObtained: null, remarks: 'Exempted due to inter-college event', updatedAt: '2026-11-12T12:00:00Z' },

  // tst_07 (12 Com M ECO /80)
  { id: 'mk_22', testId: 'tst_07', studentId: 'stu_08', status: 'Evaluated', marksObtained: 76, remarks: 'Board-ready answers', updatedAt: '2026-11-28T12:00:00Z' },
  { id: 'mk_23', testId: 'tst_07', studentId: 'stu_09', status: 'Evaluated', marksObtained: 62, remarks: 'Improved elasticity graphs', updatedAt: '2026-11-28T12:00:00Z' },
  { id: 'mk_24', testId: 'tst_07', studentId: 'stu_10', status: 'Evaluated', marksObtained: 65, remarks: 'Consistent effort', updatedAt: '2026-11-28T12:00:00Z' },
  { id: 'mk_25', testId: 'tst_07', studentId: 'stu_11', status: 'Evaluated', marksObtained: 51, remarks: 'Review national income formulas', updatedAt: '2026-11-28T12:00:00Z' },

  // tst_08 (12 Com E BK /50)
  { id: 'mk_26', testId: 'tst_08', studentId: 'stu_12', status: 'Evaluated', marksObtained: 41, remarks: 'Accurate journal entries', updatedAt: '2026-11-30T12:00:00Z' },
  { id: 'mk_27', testId: 'tst_08', studentId: 'stu_13', status: 'Evaluated', marksObtained: 37, remarks: 'Good speed', updatedAt: '2026-11-30T12:00:00Z' },
  { id: 'mk_28', testId: 'tst_08', studentId: 'stu_14', status: 'Evaluated', marksObtained: 14, remarks: 'Needs extra coaching session', updatedAt: '2026-11-30T12:00:00Z' },

  // tst_09 (11 Sci M PHY /50)
  { id: 'mk_29', testId: 'tst_09', studentId: 'stu_15', status: 'Evaluated', marksObtained: 43, remarks: 'Strong numerical solving', updatedAt: '2026-10-27T12:00:00Z' },
  { id: 'mk_30', testId: 'tst_09', studentId: 'stu_16', status: 'Evaluated', marksObtained: 39, remarks: 'Clear derivations', updatedAt: '2026-10-27T12:00:00Z' },
  { id: 'mk_31', testId: 'tst_09', studentId: 'stu_17', status: 'Evaluated', marksObtained: 46, remarks: 'Excellent grasp of vectors', updatedAt: '2026-10-27T12:00:00Z' },
  { id: 'mk_32', testId: 'tst_09', studentId: 'stu_18', status: 'Evaluated', marksObtained: 29, remarks: 'Focus on FBD diagrams', updatedAt: '2026-10-27T12:00:00Z' },

  // tst_10 (11 Sci M PHY /70)
  { id: 'mk_33', testId: 'tst_10', studentId: 'stu_15', status: 'Evaluated', marksObtained: 63, remarks: 'Steady upward trend', updatedAt: '2026-11-24T12:00:00Z' },
  { id: 'mk_34', testId: 'tst_10', studentId: 'stu_16', status: 'Evaluated', marksObtained: 57, remarks: 'Very good theory answers', updatedAt: '2026-11-24T12:00:00Z' },
  { id: 'mk_35', testId: 'tst_10', studentId: 'stu_17', status: 'Evaluated', marksObtained: 66, remarks: 'Batch topper', updatedAt: '2026-11-24T12:00:00Z' },
  { id: 'mk_36', testId: 'tst_10', studentId: 'stu_18', status: 'Evaluated', marksObtained: 44, remarks: 'Improved since Unit Test 1', updatedAt: '2026-11-24T12:00:00Z' },

  // tst_11 (11 Sci M CHEM /50)
  { id: 'mk_37', testId: 'tst_11', studentId: 'stu_15', status: 'Evaluated', marksObtained: 42, remarks: 'Good quantum number concepts', updatedAt: '2026-12-02T12:00:00Z' },
  { id: 'mk_38', testId: 'tst_11', studentId: 'stu_16', status: 'Evaluated', marksObtained: 45, remarks: 'Excellent accuracy', updatedAt: '2026-12-02T12:00:00Z' },
  { id: 'mk_39', testId: 'tst_11', studentId: 'stu_17', status: 'Evaluated', marksObtained: 44, remarks: 'Consistent across PCMB', updatedAt: '2026-12-02T12:00:00Z' },
  { id: 'mk_40', testId: 'tst_11', studentId: 'stu_18', status: 'Absent', marksObtained: null, remarks: 'Medical leave', updatedAt: '2026-12-02T12:00:00Z' },

  // tst_12 (11 Sci E CHEM /40)
  { id: 'mk_41', testId: 'tst_12', studentId: 'stu_19', status: 'Evaluated', marksObtained: 33, remarks: 'Good VSEPR structures', updatedAt: '2026-11-27T12:00:00Z' },
  { id: 'mk_42', testId: 'tst_12', studentId: 'stu_20', status: 'Evaluated', marksObtained: 35, remarks: 'Very neat diagrams', updatedAt: '2026-11-27T12:00:00Z' },
  { id: 'mk_43', testId: 'tst_12', studentId: 'stu_21', status: 'Evaluated', marksObtained: 12, remarks: 'Needs immediate follow-up', updatedAt: '2026-11-27T12:00:00Z' },

  // tst_13 (12 Sci M PHY /70)
  { id: 'mk_44', testId: 'tst_13', studentId: 'stu_22', status: 'Evaluated', marksObtained: 65, remarks: 'Exceptional accuracy', updatedAt: '2026-11-16T12:00:00Z' },
  { id: 'mk_45', testId: 'tst_13', studentId: 'stu_23', status: 'Evaluated', marksObtained: 48, remarks: 'Watch sign conventions', updatedAt: '2026-11-16T12:00:00Z' },
  { id: 'mk_46', testId: 'tst_13', studentId: 'stu_24', status: 'Evaluated', marksObtained: 59, remarks: 'Strong theoretical writing', updatedAt: '2026-11-16T12:00:00Z' },
  { id: 'mk_47', testId: 'tst_13', studentId: 'stu_25', status: 'Evaluated', marksObtained: 54, remarks: 'Good progress', updatedAt: '2026-11-16T12:00:00Z' },

  // tst_14 (12 Sci M MATH-S /80 - stu_22, stu_23, stu_25 only, not stu_24 who is Bio!)
  { id: 'mk_48', testId: 'tst_14', studentId: 'stu_22', status: 'Evaluated', marksObtained: 75, remarks: 'Near-perfect calculus paper', updatedAt: '2026-11-29T12:00:00Z' },
  { id: 'mk_49', testId: 'tst_14', studentId: 'stu_23', status: 'Evaluated', marksObtained: 53, remarks: 'Revise integration by parts', updatedAt: '2026-11-29T12:00:00Z' },
  { id: 'mk_50', testId: 'tst_14', studentId: 'stu_25', status: 'Evaluated', marksObtained: 64, remarks: 'Very good speed', updatedAt: '2026-11-29T12:00:00Z' },

  // tst_15 (12 Sci E PHY /50)
  { id: 'mk_51', testId: 'tst_15', studentId: 'stu_26', status: 'Evaluated', marksObtained: 40, remarks: 'Strong optics concepts', updatedAt: '2026-12-01T12:00:00Z' },
  { id: 'mk_52', testId: 'tst_15', studentId: 'stu_27', status: 'Evaluated', marksObtained: 21, remarks: 'Needs extra practice on interference', updatedAt: '2026-12-01T12:00:00Z' },
  { id: 'mk_53', testId: 'tst_15', studentId: 'stu_28', status: 'Evaluated', marksObtained: 35, remarks: 'Good debut test', updatedAt: '2026-12-01T12:00:00Z' },
]

const activityLogs: ActivityLog[] = [
  {
    id: 'act_01',
    timestamp: '2026-12-05T10:35:00Z',
    category: 'attendance',
    title: 'Morning Attendance Saved',
    description: '12th Science Morning – Physics (Current Electricity & Kirchhoff) recorded.',
  },
  {
    id: 'act_02',
    timestamp: '2026-12-05T10:20:00Z',
    category: 'attendance',
    title: 'Morning Attendance Saved',
    description: '11th Commerce Morning – Book Keeping & Accountancy recorded.',
  },
  {
    id: 'act_03',
    timestamp: '2026-12-02T16:15:00Z',
    category: 'test',
    title: 'Marks Published',
    description: 'Chapter Test – Atomic Structure (11th Science Morning) marks evaluated.',
  },
  {
    id: 'act_04',
    timestamp: '2026-11-28T11:30:00Z',
    category: 'student',
    title: 'New Student Admitted',
    description: 'Swati Kamble (KCC-2026-028) enrolled in 12th Science Evening Batch.',
  },
]

export function createSeedState(): AppState {
  return {
    schemaVersion: 1,
    academicYears: structuredClone(academicYears),
    standards: structuredClone(standards),
    streams: structuredClone(streams),
    batches: structuredClone(batches),
    subjects: structuredClone(subjects),
    batchSubjectConfigs: structuredClone(batchSubjectConfigs),
    students: structuredClone(students),
    teachers: structuredClone(teachers),
    attendanceSessions: structuredClone(attendanceSessions),
    attendanceRecords: structuredClone(attendanceRecords),
    tests: structuredClone(tests),
    testMarks: structuredClone(testMarks),
    activityLogs: structuredClone(activityLogs),
    settings: {
      instituteName: 'Krishna Coaching Classes',
      branchName: 'Vikhroli, Mumbai',
      address: '2nd Floor, Sai Krupa Arcade, Station Road, Vikhroli (East), Mumbai – 400083',
      phone: '+91 22 2574 0000 (Demo)',
      email: 'admin@krishnacoaching.demo',
      lowAttendanceThreshold: 75,
      passingDefaultPercent: 35,
      demoMode: true,
      supabaseConfigured: false,
    },
  }
}
