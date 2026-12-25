# Krishna Coaching Classes – Student Management System (DEMO)

Internal Admin Panel demo for **Krishna Coaching Classes, Vikhroli, Mumbai**, built with React, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Lucide icons, Recharts, and jsPDF.

- **Live Demo:** https://piyushgpt2908.github.io/krishna-student-mgmt/
- **Repository:** https://github.com/Piyushgpt2908/krishna-student-mgmt

> **Demo Notice:** All records in this live demo are fictional sample data persisted locally in browser `localStorage` via a Supabase-ready `DataProvider` abstraction (`src/services/dataProvider.ts`). Use **Settings → Reset Sample Demo Data** at any time to restore the default dataset.

---

## Demo Video

![Krishna Coaching Classes SMS Demo Walkthrough](./docs/demo/demo.gif)

- Download / watch full MP4 recording: [demo.mp4](./docs/demo/demo.mp4)

---

## Architecture Diagram

```mermaid
flowchart TB
    subgraph UI["Presentation Layer (React 19 + TypeScript + Tailwind CSS + Radix UI)"]
        Layout["AdminLayout (Collapsible Sidebar + Top Nav)"]
        Pages["10 Admin Modules<br/>Dashboard • Students • Batches • Subjects • Attendance<br/>Tests & Marks • Analytics • Reports • Teachers • Settings"]
        Charts["Recharts Visualizations<br/>(Attendance Trends & Batch/Student Performance)"]
        Layout --> Pages
        Pages --> Charts
    end

    subgraph Core["Application State & Domain Engines"]
        Store["AppStoreProvider (src/store/useAppStore.tsx)<br/>In-place Student Edits • Subject Validation • Deduplicated Sessions"]
        Analytics["Analytics Engine (src/utils/analytics.ts)<br/>Attendance % = (Present + Late) / Completed × 100<br/>Weighted Academic Averages & Score Trends"]
        PDF["A4 PDF Engine (src/utils/pdfGenerator.ts)<br/>jsPDF Individual Test & Period Reports + Embedded Vector Charts"]
        WA["WhatsApp Click-to-Chat Workflow<br/>(wa.me Prefilled Guardian Summary + Manual PDF Attach)"]
    end

    subgraph Persistence["Persistence Layer (Supabase-Ready)"]
        DP["DataProvider Interface (src/services/dataProvider.ts)"]
        LS["LocalStorageDataProvider<br/>(Active Demo Mode: kcc_sms_demo_state_v1)"]
        Seed["Seed Dataset (src/data/seed.ts)<br/>8 Batches • 28 Students • 8 Teachers • 42 Sessions • 17 Tests"]
        Supa["Future Supabase Adapter<br/>(PostgreSQL + Auth + RLS via SUPABASE_TABLE_MAP)"]
        DP --> LS
        LS -.-> Seed
        DP -. "Drop-in swap" .-> Supa
    end

    subgraph Hosting["CI/CD & Live Hosting"]
        GHA["GitHub Actions (.github/workflows/deploy.yml)<br/>npm ci → vite build → deploy-pages"]
        GHP["GitHub Pages<br/>https://piyushgpt2908.github.io/krishna-student-mgmt/"]
        GHA --> GHP
    end

    Pages <--> Store
    Store --> Analytics
    Store --> PDF
    Pages --> WA
    Store <--> DP
```

### Academic & Data Hierarchy

```text
Academic Year (e.g., 2026-27)
 └── Standard (11th, 12th, ...)
      └── Stream (Commerce, Science, ...)
           └── Batch (Morning / Evening + Capacity & Timings)
                ├── BatchSubjectConfig (Compulsory + Dynamic Optional Groups with min/max rules)
                ├── Students (Enrolled in Compulsory + Validated Optional Subjects)
                ├── AttendanceSessions (Unique per Batch + Subject + Date)
                └── Tests & TestMarks (Scoped strictly to Subject-Enrolled Students)
```

---

## Screenshots

### 1. Admin Dashboard (Live KPIs, Trends & Alerts)
![Dashboard](./docs/screenshots/01-dashboard.png)

### 2. Flexible Subject Management (Compulsory & Optional Groups)
![Subject Management](./docs/screenshots/02-subject-management.png)

### 3. Student Directory & Admission with Dynamic Subject Rules
![Students Directory](./docs/screenshots/03-students-directory.png)

![New Student Admission Modal](./docs/screenshots/04-student-admission-modal.png)

### 4. Dedicated 6-Tab Student Profile
![Student Profile](./docs/screenshots/05-student-profile.png)

### 5. Subject-Scoped Attendance Register
![Attendance Register](./docs/screenshots/06-attendance-register.png)

### 6. Tests & Spreadsheet Marks Entry
![Tests and Marks](./docs/screenshots/07-tests-marks.png)

### 7. Performance Analytics (Batch & Student Level)
![Performance Analytics](./docs/screenshots/08-performance-analytics.png)

### 8. A4 PDF Reports & Parent WhatsApp Sharing
![Student Reports and A4 PDF Preview](./docs/screenshots/09-student-reports-pdf.png)

---

## Core Modules Implemented

1. **Dashboard** – Live KPIs (active students, batches, teachers, today's & average attendance, tests conducted, weighted average performance, students requiring attention), Recharts trend/bar charts, low-attendance alerts, upcoming tests, and activity feed.
2. **Students** – Auto-generated student IDs (`KCC-YYYY-XXX`), cascading batch selection, automatic compulsory subject assignment + min/max validated optional subject groups, directory search & filters, in-place profile editing (no duplicates), status management, and a 6-tab Student Profile (`Overview`, `Subject Enrollments`, `Attendance`, `Test Results`, `Performance Analytics`, `Reports`).
3. **Courses & Batches** – Create and manage Academic Years, Standards, Streams, and Batches with capacity tracking and timings.
4. **Subject Management** – Configure per-batch compulsory subjects and dynamic optional subject groups (`minSelect` / `maxSelect`), copy configurations across batches, and maintain the master subject catalog.
5. **Attendance** – Step-by-step attendance register scoped strictly to students enrolled in the chosen subject, `Mark All Present`, individual statuses (`Present`, `Absent`, `Leave`, `Late`), duplicate-session prevention with correction mode, session history, and monthly percentages using `(Present + Late) / Applicable Completed Sessions × 100`.
6. **Tests & Marks** – Create tests and enter marks in a spreadsheet-style table (`Evaluated`, `Absent`, `Exempted`) restricted to enrolled students with automatic percentage and Pass/Fail calculation.
7. **Performance Analytics** – Batch-level and student-level Recharts analytics derived solely from stored attendance and test records.
8. **Student Reports** – Live A4 document preview and `jsPDF` download for **Individual Test Reports** and **Monthly / Custom Period Reports** (with enrolled-subject attendance, test table, embedded vector chart, and editable teacher observations), plus a `wa.me` WhatsApp workflow instructing staff to attach the downloaded PDF manually.
9. **Teachers** – Faculty management with subject and batch assignments.
10. **Settings** – Institute branding, attendance/passing thresholds, Supabase table mapping reference, and sample demo data reset.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives, Lucide React
- **Charts & PDF:** Recharts, jsPDF
- **Persistence:** `localStorage` via Supabase-ready `DataProvider` interface
- **Deployment:** GitHub Actions → GitHub Pages

---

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
