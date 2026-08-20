import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './admin/pages/Login';
import AdminLayout from './admin/layouts/AdminLayout';
import Dashboard from './admin/pages/Dashboard';
import Users from './admin/pages/Users';
import Jobs from './admin/pages/Jobs';
import Internships from './admin/pages/Internships';
import Applications from './admin/pages/Applications';
import Courses from './admin/pages/Courses';
import Quizzes from './admin/pages/Quizzes';
import AIInterviews from './admin/pages/AIInterviews';
import QuizMonitoring from './admin/pages/QuizMonitoring';
import Certificates from './admin/pages/Certificates';
import Payments from './admin/pages/Payments';
import ITServices from './admin/pages/ITServices';
import DeveloperHiring from './admin/pages/DeveloperHiring';
import Contacts from './admin/pages/Contacts';
import Analytics from './admin/pages/Analytics';
import Settings from './admin/pages/Settings';

function ProtectedRoute({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user || !isAdmin) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/admin" replace /> : <Login />} />
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="internships" element={<Internships />} />
        <Route path="applications" element={<Applications />} />
        <Route path="courses" element={<Courses />} />
        <Route path="quizzes" element={<Quizzes />} />
        <Route path="ai-interviews" element={<AIInterviews />} />
        <Route path="quiz-monitoring" element={<QuizMonitoring />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="payments" element={<Payments />} />
        <Route path="it-services" element={<ITServices />} />
        <Route path="developer-hiring" element={<DeveloperHiring />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
