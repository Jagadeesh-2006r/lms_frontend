import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { AdminRoute, StudentRoute, ParentRoute, FacultyRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';
import StudentLayout from './components/student/StudentLayout';
import ParentLayout from './components/parent/ParentLayout';
import FacultyLayout from './components/faculty/FacultyLayout';

// Admin pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Activities from './pages/Activities';
import Challenges from './pages/Challenges';
import Leaderboard from './pages/Leaderboard';
import Analytics from './pages/Analytics';
import Content from './pages/Content';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Attendance from './pages/Attendance';
import AdminFeedback from './pages/AdminFeedback';
import AdminLeave from './pages/AdminLeave';
import AdminContest from './pages/AdminContest';
import EngagementHub from './pages/EngagementHub';
import AdminLibrary from './pages/AdminLibrary';
import AdminFaculty from './pages/AdminFaculty';
import AdminDepartments from './pages/AdminDepartments';
import AdminFees from './pages/AdminFees';
import AdminExams from './pages/AdminExams';
import AdminCourses from './pages/AdminCourses';

// Student pages
import StudentLogin from './pages/student/StudentLogin';
import StudentActivities from './pages/student/StudentActivities';
import StudentChallenges from './pages/student/StudentChallenges';
import StudentLeaderboard from './pages/student/StudentLeaderboard';
import StudentContent from './pages/student/StudentContent';
import StudentNotifications from './pages/student/StudentNotifications';
import StudentProfile from './pages/student/StudentProfile';
import StudentFeedback from './pages/student/StudentFeedback';
import StudentLeave from './pages/student/StudentLeave';
import StudentContest from './pages/student/StudentContest';
import StudentEngagement from './pages/student/StudentEngagement';
import StudentLibrary from './pages/student/StudentLibrary';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentResults from './pages/student/StudentResults';
import StudentFees from './pages/student/StudentFees';
import StudentAssignments from './pages/student/StudentAssignments';
import StudentDocuments from './pages/student/StudentDocuments';
import StudentCourses from './pages/student/StudentCourses';
import StudentSettings from './pages/student/StudentSettings';
import StudentDashboardEnhanced from './pages/student/StudentDashboardEnhanced';

// Faculty pages
import FacultyLogin from './pages/faculty/FacultyLogin';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyStudents from './pages/faculty/FacultyStudents';
import FacultyAttendance from './pages/faculty/FacultyAttendance';
import FacultyCourses from './pages/faculty/FacultyCourses';
import FacultyExams from './pages/faculty/FacultyExams';
import FacultyAssignments from './pages/faculty/FacultyAssignments';
import FacultyEngagement from './pages/faculty/FacultyEngagement';
import FacultyChallenges from './pages/faculty/FacultyChallenges';
import FacultyDocuments from './pages/faculty/FacultyDocuments';

// Parent pages
import ParentLogin from './pages/parent/ParentLogin';
import ParentDashboard from './pages/parent/ParentDashboard';
import ParentAttendance from './pages/parent/ParentAttendance';
import ParentLeaves from './pages/parent/ParentLeaves';
import ParentNotifications from './pages/parent/ParentNotifications';
import ParentResults from './pages/parent/ParentResults';

import './styles/global.css';

const AdminLayout = ({ children }) => (
  <AdminRoute><Layout>{children}</Layout></AdminRoute>
);

const SLayout = ({ children }) => (
  <StudentRoute><StudentLayout>{children}</StudentLayout></StudentRoute>
);

const PLayout = ({ children }) => (
  <ParentRoute><ParentLayout>{children}</ParentLayout></ParentRoute>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/faculty/login" element={<FacultyLogin />} />
          <Route path="/parent/login" element={<ParentLogin />} />
          <Route path="/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />
          <Route path="/students" element={<AdminLayout><Students /></AdminLayout>} />
          <Route path="/activities" element={<AdminLayout><Activities /></AdminLayout>} />
          <Route path="/challenges" element={<AdminLayout><Challenges /></AdminLayout>} />
          <Route path="/leaderboard" element={<AdminLayout><Leaderboard /></AdminLayout>} />
          <Route path="/analytics" element={<AdminLayout><Analytics /></AdminLayout>} />
          <Route path="/content" element={<AdminLayout><Content /></AdminLayout>} />
          <Route path="/notifications" element={<AdminLayout><Notifications /></AdminLayout>} />
          <Route path="/reports" element={<AdminLayout><Reports /></AdminLayout>} />
          <Route path="/attendance" element={<AdminLayout><Attendance /></AdminLayout>} />
          <Route path="/feedback" element={<AdminLayout><AdminFeedback /></AdminLayout>} />
          <Route path="/leave-requests" element={<AdminLayout><AdminLeave /></AdminLayout>} />
          <Route path="/contests" element={<AdminLayout><AdminContest /></AdminLayout>} />
          <Route path="/engagement" element={<AdminLayout><EngagementHub /></AdminLayout>} />
          <Route path="/library" element={<AdminLayout><AdminLibrary /></AdminLayout>} />
          <Route path="/faculty-management" element={<AdminLayout><AdminFaculty /></AdminLayout>} />
          <Route path="/departments" element={<AdminLayout><AdminDepartments /></AdminLayout>} />
          <Route path="/courses" element={<AdminLayout><AdminCourses /></AdminLayout>} />
          <Route path="/fees" element={<AdminLayout><AdminFees /></AdminLayout>} />
          <Route path="/exams" element={<AdminLayout><AdminExams /></AdminLayout>} />

          {/* Student routes */}
          <Route path="/student/dashboard" element={<SLayout><StudentDashboardEnhanced /></SLayout>} />
          <Route path="/student/courses" element={<SLayout><StudentCourses /></SLayout>} />
          <Route path="/student/activities" element={<SLayout><StudentActivities /></SLayout>} />
          <Route path="/student/challenges" element={<SLayout><StudentChallenges /></SLayout>} />
          <Route path="/student/leaderboard" element={<SLayout><StudentLeaderboard /></SLayout>} />
          <Route path="/student/content" element={<SLayout><StudentContent /></SLayout>} />
          <Route path="/student/notifications" element={<SLayout><StudentNotifications /></SLayout>} />
          <Route path="/student/profile" element={<SLayout><StudentProfile /></SLayout>} />
          <Route path="/student/feedback" element={<SLayout><StudentFeedback /></SLayout>} />
          <Route path="/student/leave" element={<SLayout><StudentLeave /></SLayout>} />
          <Route path="/student/contest" element={<SLayout><StudentContest /></SLayout>} />
          <Route path="/student/engagement" element={<SLayout><StudentEngagement /></SLayout>} />
          <Route path="/student/library" element={<SLayout><StudentLibrary /></SLayout>} />
          <Route path="/student/attendance" element={<SLayout><StudentAttendance /></SLayout>} />
          <Route path="/student/results" element={<SLayout><StudentResults /></SLayout>} />
          <Route path="/student/fees" element={<SLayout><StudentFees /></SLayout>} />
          <Route path="/student/assignments" element={<SLayout><StudentAssignments /></SLayout>} />
          <Route path="/student/documents" element={<SLayout><StudentDocuments /></SLayout>} />
          <Route path="/student/settings" element={<SLayout><StudentSettings /></SLayout>} />

          {/* Parent routes */}
          <Route path="/parent/dashboard" element={<PLayout><ParentDashboard /></PLayout>} />
          <Route path="/parent/attendance" element={<PLayout><ParentAttendance /></PLayout>} />
          <Route path="/parent/leaves" element={<PLayout><ParentLeaves /></PLayout>} />
          <Route path="/parent/notifications" element={<PLayout><ParentNotifications /></PLayout>} />
          <Route path="/parent/results" element={<PLayout><ParentResults /></PLayout>} />

          {/* Faculty routes */}
          <Route element={<FacultyRoute><FacultyLayout /></FacultyRoute>}>
            <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
            <Route path="/faculty/students" element={<FacultyStudents />} />
            <Route path="/faculty/attendance" element={<FacultyAttendance />} />
            <Route path="/faculty/courses" element={<FacultyCourses />} />
            <Route path="/faculty/exams" element={<FacultyExams />} />
            <Route path="/faculty/assignments" element={<FacultyAssignments />} />
            <Route path="/faculty/challenges" element={<FacultyChallenges />} />
            <Route path="/faculty/documents" element={<FacultyDocuments />} />
            <Route path="/faculty/engagement" element={<FacultyEngagement />} />
            <Route index element={<Navigate to="/faculty/dashboard" replace />} />
          </Route>
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
