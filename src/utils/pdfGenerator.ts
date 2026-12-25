import { jsPDF } from 'jspdf'
import { formatDate, formatPercent, getTodayISO } from '@/lib/utils'
import type { AppState, Student } from '@/types/domain'
import {
  computeStudentAnalytics,
  type EvaluatedMarkDetail,
  getBatchDisplayName,
} from '@/utils/analytics'

function drawInstituteHeader(doc: jsPDF, state: AppState, subtitle: string) {
  // Navy top banner
  doc.setFillColor(23, 54, 93) // #17365D
  doc.rect(0, 0, 210, 30, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(state.settings.instituteName.toUpperCase(), 14, 13)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(
    `${state.settings.branchName} • ${state.settings.address}`,
    14,
    19.5
  )
  doc.text(`Phone: ${state.settings.phone} • Email: ${state.settings.email}`, 14, 24.5)

  // DEMO badge top-right
  doc.setFillColor(37, 99, 235) // #2563EB
  doc.roundedRect(172, 8, 24, 7, 1.5, 1.5, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('DEMO', 184, 12.8, { align: 'center' })

  // Report title bar
  doc.setFillColor(248, 250, 252)
  doc.rect(14, 35, 182, 10, 'F')
  doc.setDrawColor(226, 232, 240)
  doc.rect(14, 35, 182, 10, 'S')
  doc.setTextColor(23, 32, 51)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text(subtitle, 18, 41.5)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(100, 116, 139)
  doc.text(`Generated: ${formatDate(getTodayISO())}`, 192, 41.5, { align: 'right' })
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  doc.setDrawColor(226, 232, 240)
  doc.line(14, 282, 196, 282)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text(
    'Krishna Coaching Classes, Vikhroli, Mumbai • Official Demo Academic Record',
    14,
    287
  )
  doc.text(`Page ${pageNum} of ${totalPages}`, 196, 287, { align: 'right' })
}

export function downloadIndividualTestPdf(
  student: Student,
  detail: EvaluatedMarkDetail,
  state: AppState
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const batch = state.batches.find((b) => b.id === student.batchId)
  const batchName = batch ? getBatchDisplayName(batch, state) : student.batchId

  drawInstituteHeader(doc, state, 'INDIVIDUAL TEST PERFORMANCE REPORT')

  // Student Details Box
  let y = 52
  doc.setDrawColor(226, 232, 240)
  doc.setFillColor(255, 255, 255)
  doc.roundedRect(14, y, 182, 34, 2, 2, 'S')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 54, 93)
  doc.text('STUDENT INFORMATION', 18, y + 7)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 32, 51)
  doc.text(`Name: ${student.fullName}`, 18, y + 14)
  doc.text(`Student ID: ${student.studentCode}`, 115, y + 14)
  doc.text(`Batch: ${batchName}`, 18, y + 21)
  doc.text(`Status: ${student.status}`, 115, y + 21)
  doc.text(`Guardian: ${student.parentName}`, 18, y + 28)
  doc.text(`Guardian Phone: ${student.parentPhone}`, 115, y + 28)

  // Test Summary Box
  y = 94
  doc.roundedRect(14, y, 182, 58, 2, 2, 'S')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 54, 93)
  doc.text('ASSESSMENT RESULT', 18, y + 7)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(23, 32, 51)
  doc.text(`Test Name: ${detail.test.name}`, 18, y + 16)
  doc.text(`Test Date: ${formatDate(detail.test.testDate)}`, 125, y + 16)
  doc.text(`Subject: ${detail.subjectName} (${detail.subjectCode})`, 18, y + 23)
  doc.text(`Test Type: ${detail.test.testType}`, 125, y + 23)

  // Score highlight cards inside box
  const boxY = y + 30
  const cardW = 41
  const cards = [
    {
      label: 'Marks Obtained',
      value:
        detail.mark.status === 'Evaluated'
          ? String(detail.mark.marksObtained ?? 0)
          : detail.mark.status,
    },
    { label: 'Maximum Marks', value: String(detail.test.maxMarks) },
    { label: 'Percentage', value: formatPercent(detail.percentage) },
    { label: 'Result Status', value: detail.resultStatus },
  ]
  cards.forEach((c, idx) => {
    const cx = 18 + idx * (cardW + 3.3)
    doc.setFillColor(248, 250, 252)
    doc.roundedRect(cx, boxY, cardW, 20, 1.5, 1.5, 'F')
    doc.setDrawColor(226, 232, 240)
    doc.roundedRect(cx, boxY, cardW, 20, 1.5, 1.5, 'S')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(c.label, cx + 3, boxY + 6.5)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    if (c.label === 'Result Status' && detail.resultStatus === 'Pass') {
      doc.setTextColor(5, 150, 105)
    } else if (c.label === 'Result Status' && detail.resultStatus === 'Fail') {
      doc.setTextColor(220, 38, 38)
    } else {
      doc.setTextColor(23, 54, 93)
    }
    doc.text(c.value, cx + 3, boxY + 15)
  })

  // Teacher Remarks
  y = 160
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(14, y, 182, 32, 2, 2, 'S')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 54, 93)
  doc.text('TEACHER REMARKS', 18, y + 7)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 32, 51)
  const remarkLines = doc.splitTextToSize(
    detail.mark.remarks || 'No additional remarks recorded for this assessment.',
    174
  )
  doc.text(remarkLines, 18, y + 15)

  // Signature strip
  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text('Parent / Guardian Signature', 18, 255)
  doc.line(18, 250, 72, 250)
  doc.text('Principal / Academic Coordinator', 142, 255)
  doc.line(140, 250, 194, 250)

  drawFooter(doc, 1, 1)

  const fileName = `${student.studentCode}_${detail.subjectCode}_Test_Report.pdf`
  doc.save(fileName)
  return fileName
}

export function downloadMonthlyPeriodPdf(
  student: Student,
  state: AppState,
  options: {
    dateFrom: string
    dateTo: string
    observations: string
  }
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const batch = state.batches.find((b) => b.id === student.batchId)
  const batchName = batch ? getBatchDisplayName(batch, state) : student.batchId
  const analytics = computeStudentAnalytics(student, state, {
    dateFrom: options.dateFrom || undefined,
    dateTo: options.dateTo || undefined,
  })

  drawInstituteHeader(doc, state, 'STUDENT PROGRESS & PERIOD REPORT')

  let y = 51
  // Profile & Period Box
  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(14, y, 182, 32, 2, 2, 'S')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(23, 54, 93)
  doc.text('STUDENT PROFILE & REPORTING PERIOD', 18, y + 6.5)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(23, 32, 51)
  doc.text(`Student: ${student.fullName} (${student.studentCode})`, 18, y + 13.5)
  doc.text(`Batch: ${batchName}`, 112, y + 13.5)
  doc.text(`Guardian: ${student.parentName} (${student.parentPhone})`, 18, y + 20)
  doc.text(
    `Period: ${formatDate(options.dateFrom)} to ${formatDate(options.dateTo)}`,
    112,
    y + 20
  )
  doc.text(
    `Overall Attendance: ${formatPercent(analytics.attendance.percentage)} (${analytics.attendance.attended}/${analytics.attendance.totalSessions})`,
    18,
    y + 26.5
  )
  doc.text(
    `Overall Weighted Avg: ${formatPercent(analytics.weightedAveragePercent)}`,
    112,
    y + 26.5
  )

  // Subject-wise Attendance Table (enrolled subjects only)
  y = 90
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 54, 93)
  doc.text('1. SUBJECT-WISE ATTENDANCE (ENROLLED SUBJECTS)', 14, y)
  y += 3

  doc.setFillColor(241, 245, 249)
  doc.rect(14, y, 182, 7, 'F')
  doc.setFontSize(8)
  doc.setTextColor(71, 85, 105)
  doc.text('Subject', 17, y + 4.8)
  doc.text('Completed', 95, y + 4.8)
  doc.text('Present', 118, y + 4.8)
  doc.text('Late', 138, y + 4.8)
  doc.text('Absent/Leave', 155, y + 4.8)
  doc.text('Attendance %', 193, y + 4.8, { align: 'right' })
  y += 7

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(23, 32, 51)
  for (const sa of analytics.subjectAttendance) {
    doc.setDrawColor(241, 245, 249)
    doc.line(14, y + 6.5, 196, y + 6.5)
    doc.text(`${sa.subjectName} (${sa.subjectCode})`, 17, y + 4.5)
    doc.text(String(sa.totalSessions), 98, y + 4.5)
    doc.text(String(sa.present), 121, y + 4.5)
    doc.text(String(sa.late), 140, y + 4.5)
    doc.text(`${sa.absent} / ${sa.leave}`, 160, y + 4.5)
    doc.setFont('helvetica', 'bold')
    doc.text(formatPercent(sa.percentage), 193, y + 4.5, { align: 'right' })
    doc.setFont('helvetica', 'normal')
    y += 6.8
  }

  // Test-wise Marks Table
  y += 7
  if (y > 235) {
    doc.addPage()
    drawInstituteHeader(doc, state, 'STUDENT PROGRESS & PERIOD REPORT (CONT.)')
    y = 52
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(23, 54, 93)
  doc.text('2. TEST-WISE MARKS & SUBJECT PERFORMANCE', 14, y)
  y += 3

  doc.setFillColor(241, 245, 249)
  doc.rect(14, y, 182, 7, 'F')
  doc.setFontSize(8)
  doc.setTextColor(71, 85, 105)
  doc.text('Date', 17, y + 4.8)
  doc.text('Test Name', 40, y + 4.8)
  doc.text('Subject', 112, y + 4.8)
  doc.text('Score', 150, y + 4.8)
  doc.text('%', 173, y + 4.8)
  doc.text('Result', 193, y + 4.8, { align: 'right' })
  y += 7

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(23, 32, 51)
  if (analytics.testHistory.length === 0) {
    doc.text('No tests recorded in this reporting period.', 17, y + 5)
    y += 8
  } else {
    for (const t of analytics.testHistory) {
      if (y > 265) {
        doc.addPage()
        drawInstituteHeader(doc, state, 'STUDENT PROGRESS & PERIOD REPORT (CONT.)')
        y = 52
      }
      doc.setDrawColor(241, 245, 249)
      doc.line(14, y + 6.5, 196, y + 6.5)
      doc.text(formatDate(t.test.testDate), 17, y + 4.5)
      doc.text(t.test.name.slice(0, 36), 40, y + 4.5)
      doc.text(t.subjectCode, 112, y + 4.5)
      doc.text(
        t.mark.status === 'Evaluated'
          ? `${t.mark.marksObtained}/${t.test.maxMarks}`
          : t.mark.status,
        150,
        y + 4.5
      )
      doc.text(formatPercent(t.percentage), 173, y + 4.5)
      doc.setFont('helvetica', 'bold')
      doc.text(t.resultStatus, 193, y + 4.5, { align: 'right' })
      doc.setFont('helvetica', 'normal')
      y += 6.8
    }
  }

  // Vector Subject Performance Chart
  const chartItems = analytics.subjectPerformance.filter((s) => s.averagePercent !== null)
  if (chartItems.length > 0) {
    if (y > 210) {
      doc.addPage()
      drawInstituteHeader(doc, state, 'STUDENT PROGRESS & PERIOD REPORT (CONT.)')
      y = 52
    } else {
      y += 8
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.setTextColor(23, 54, 93)
    doc.text('3. SUBJECT-WISE PERFORMANCE CHART (%)', 14, y)
    y += 4

    const chartX = 14
    const chartY = y
    const chartW = 182
    const chartH = 38
    doc.setDrawColor(226, 232, 240)
    doc.setFillColor(252, 253, 255)
    doc.roundedRect(chartX, chartY, chartW, chartH, 1.5, 1.5, 'FD')

    const plotLeft = chartX + 14
    const plotBottom = chartY + chartH - 8
    const plotHeight = chartH - 14
    const barSlot = Math.min(28, (chartW - 24) / chartItems.length)
    const barWidth = Math.max(10, barSlot * 0.55)

    // Baseline
    doc.setDrawColor(203, 213, 225)
    doc.line(plotLeft, plotBottom, chartX + chartW - 8, plotBottom)

    chartItems.forEach((item, idx) => {
      const pct = Math.min(100, Math.max(0, item.averagePercent ?? 0))
      const bh = (pct / 100) * plotHeight
      const bx = plotLeft + idx * barSlot + (barSlot - barWidth) / 2
      const by = plotBottom - bh

      doc.setFillColor(37, 99, 235)
      doc.rect(bx, by, barWidth, bh, 'F')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.5)
      doc.setTextColor(23, 54, 93)
      doc.text(`${pct.toFixed(0)}%`, bx + barWidth / 2, by - 1.5, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7.5)
      doc.setTextColor(71, 85, 105)
      doc.text(item.subjectCode, bx + barWidth / 2, plotBottom + 4.5, { align: 'center' })
    })

    y = chartY + chartH + 6
  }

  // Teacher Observations
  if (y > 235) {
    doc.addPage()
    drawInstituteHeader(doc, state, 'STUDENT PROGRESS & PERIOD REPORT (CONT.)')
    y = 52
  } else {
    y += 4
  }

  doc.setDrawColor(226, 232, 240)
  doc.roundedRect(14, y, 182, 26, 2, 2, 'S')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(23, 54, 93)
  doc.text('4. TEACHER OBSERVATIONS', 18, y + 6.5)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(23, 32, 51)
  const obsLines = doc.splitTextToSize(
    options.observations.trim() ||
      'Regular attendance and consistent test practice are encouraged for steady board exam readiness.',
    174
  )
  doc.text(obsLines, 18, y + 13)

  const totalPages = doc.getNumberOfPages()
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p)
    drawFooter(doc, p, totalPages)
  }

  const fileName = `${student.studentCode}_Period_Report_${options.dateFrom || 'all'}.pdf`
  doc.save(fileName)
  return fileName
}
