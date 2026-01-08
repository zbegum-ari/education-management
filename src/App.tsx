import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { TeacherAssignments } from './pages/teacher/Assignments';
import { TeacherGrades } from './pages/teacher/Grades';
import { TeacherAnnouncements } from './pages/teacher/Announcements';
import { TeacherClasses } from './pages/teacher/Classes';
import { StudentAnnouncements } from './pages/student/Announcements';
import { StudentAssignments } from './pages/student/MyAssignments';
import { StudentGrades } from './pages/student/MyGrades';
import { JoinClass } from './pages/student/JoinClass';
import { Profile } from './pages/Profile';
import { CalendarPage } from './pages/Calendar';
import { NotificationsPage } from './pages/Notifications';

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
        <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/assignments"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <Layout>
                <TeacherAssignments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/exams"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <Layout>
                <TeacherAssignments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/grades"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <Layout>
                <TeacherGrades />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-assignments"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <Layout>
                <StudentAssignments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-exams"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <Layout>
                <StudentAssignments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-grades"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <Layout>
                <StudentGrades />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/join-class"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <Layout>
                <JoinClass />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/announcements"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <Layout>
                <TeacherAnnouncements />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/student-announcements"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <Layout>
                <StudentAnnouncements />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/classes"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <Layout>
                <TeacherClasses />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <Profile />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/calendar"
          element={
            <ProtectedRoute>
              <Layout>
                <CalendarPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Layout>
                <NotificationsPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
    </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
