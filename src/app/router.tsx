import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './Layout';
import { DashboardPage } from '../features/dashboard/presentation/pages/DashboardPage';
import { AttendancePage } from '../features/attendance/presentation/pages/AttendancePage';
import { TasksPage } from '../features/tasks/presentation/pages/TasksPage';
import { PomodoroPage } from '../features/pomodoro/presentation/pages/PomodoroPage';

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="pomodoro" element={<PomodoroPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
