# Krishna Coaching Classes – Student Management System (DEMO)

Internal Admin Panel demo for **Krishna Coaching Classes, Vikhroli, Mumbai**, built with React, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Lucide icons, Recharts, and jsPDF.

> **Demo Notice:** All data is fictional sample data persisted locally in browser `localStorage` via a Supabase-ready `DataProvider` abstraction (`src/services/dataProvider.ts`).

## Modules Included

1. **Dashboard** – Live KPIs, attendance & performance charts, low-attendance alerts, upcoming tests, and activity feed
2. **Students** – Admission form with dynamic batch compulsory/optional subject validation, search & filters, in-place edits, and 6-tab Student Profile
3. **Courses & Batches** – Academic Year → Standard → Stream → Batch hierarchy management
4. **Subject Management** – Flexible per-batch compulsory subjects and optional subject groups (`minSelect` / `maxSelect`) + master subject catalog
5. **Attendance** – Subject-scoped attendance marking, duplicate-session prevention with correction mode, and monthly attendance % (`(Present + Late) / Applicable Completed Sessions × 100`)
6. **Tests & Marks** – Test creation and spreadsheet-style marks entry (`Evaluated`, `Absent`, `Exempted`) restricted to subject-enrolled students
7. **Performance Analytics** – Batch-level and student-level Recharts analytics calculated from stored records
8. **Student Reports** – A4 PDF preview & download (Individual Test Report and Monthly/Custom Period Report) + WhatsApp click-to-chat sharing workflow
9. **Teachers** – Faculty directory and subject/batch assignments
10. **Settings** – Institute profile, alert thresholds, Supabase table mapping reference, and sample data reset

## Local Development

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```
