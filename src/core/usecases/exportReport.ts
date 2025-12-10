import { utils, write } from 'xlsx';
import { jsPDF } from 'jspdf';
import type { Attendance } from '../domain/entities/Attendance';
import type { Task } from '../domain/entities/Task';
import type { ProductivityScore } from '../domain/entities/ProductivityScore';
import { format } from 'date-fns';

interface ReportData {
  attendances: Attendance[];
  tasks: Task[];
  productivityScores: ProductivityScore[];
  weekStart: string;
  weekEnd: string;
}

export const exportToExcel = (data: ReportData): void => {
  const wb = utils.book_new();
  
  const attendanceData = data.attendances.map(a => ({
    Date: a.date,
    'Time In': a.timeIn,
    'Time Out': a.timeOut || 'N/A',
    'Total Hours': a.totalHours.toFixed(2),
    'Break Minutes': a.breakMinutes,
    'Work Type': a.workType,
    Status: a.status,
    'Late?': a.isLate ? 'Yes' : 'No',
  }));
  
  const tasksData = data.tasks.map(t => ({
    Date: t.date,
    Title: t.title,
    Project: t.project || 'N/A',
    'Duration (min)': t.duration,
    Completed: t.completed ? 'Yes' : 'No',
  }));
  
  const scoreData = data.productivityScores.map(s => ({
    Date: s.date,
    'Active Hours': s.activeHours.toFixed(2),
    'Task Completion': (s.taskCompletionRate * 100).toFixed(1) + '%',
    'Pomodoro Consistency': (s.pomodoroConsistency * 100).toFixed(1) + '%',
    'Productivity Score': s.finalScore,
  }));
  
  const ws1 = utils.json_to_sheet(attendanceData);
  const ws2 = utils.json_to_sheet(tasksData);
  const ws3 = utils.json_to_sheet(scoreData);
  
  utils.book_append_sheet(wb, ws1, 'Attendance');
  utils.book_append_sheet(wb, ws2, 'Tasks');
  utils.book_append_sheet(wb, ws3, 'Productivity');
  
  const wbout = write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `weekly-report-${data.weekStart}-to-${data.weekEnd}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportToPDF = (data: ReportData): void => {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text('Weekly Report', 20, 20);
  doc.setFontSize(12);
  doc.text(`${data.weekStart} to ${data.weekEnd}`, 20, 30);
  
  let yPos = 45;
  
  doc.setFontSize(14);
  doc.text('Attendance Summary', 20, yPos);
  yPos += 10;
  
  doc.setFontSize(10);
  data.attendances.forEach(att => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    doc.text(`${att.date}: ${att.totalHours.toFixed(2)}h (${att.workType})`, 20, yPos);
    yPos += 7;
  });
  
  yPos += 5;
  doc.setFontSize(14);
  doc.text('Productivity Scores', 20, yPos);
  yPos += 10;
  
  doc.setFontSize(10);
  data.productivityScores.forEach(score => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    doc.text(`${score.date}: Score ${score.finalScore}`, 20, yPos);
    yPos += 7;
  });
  
  const avgScore = data.productivityScores.reduce((sum, s) => sum + s.finalScore, 0) / data.productivityScores.length;
  const totalHours = data.attendances.reduce((sum, a) => sum + a.totalHours, 0);
  
  yPos += 10;
  doc.setFontSize(12);
  doc.text(`Average Productivity Score: ${avgScore.toFixed(1)}`, 20, yPos);
  yPos += 7;
  doc.text(`Total Hours Worked: ${totalHours.toFixed(2)}h`, 20, yPos);
  
  doc.save(`weekly-report-${data.weekStart}-to-${data.weekEnd}.pdf`);
};
