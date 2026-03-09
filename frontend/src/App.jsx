import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import HomePage        from './pages/HomePage';
import LoginPage       from './pages/LoginPage';
import RegisterPage    from './pages/RegisterPage';
import JobsPage        from './pages/JobsPage';
import JobDetailPage   from './pages/JobDetailPage';
import ProfilePage     from './pages/ProfilePage';
import ApplicationsPage from './pages/ApplicationsPage';
import EmployerDashboard from './pages/EmployerDashboard';
import PostJobPage     from './pages/PostJobPage';
import AIMatchPage     from './pages/AIMatchPage';
import ChatbotPage     from './pages/ChatbotPage';
import NotFoundPage    from './pages/NotFoundPage';

// Layout
import Navbar from './components/common/Navbar';

// ─── Route Guards ────────────────────────────────────────────────────────────
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const EmployerRoute = ({ children }) => {
  const { user, loading, isEmployer } = useAuth();
  if (loading) return null;
  if (!user)       return <Navigate to="/login" replace />;
  if (!isEmployer) return <Navigate to="/" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
};

// ─── App ─────────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"           element={<HomePage />} />
          <Route path="/jobs"       element={<JobsPage />} />
          <Route path="/jobs/:id"   element={<JobDetailPage />} />

          <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          <Route path="/profile"       element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/applications"  element={<PrivateRoute><ApplicationsPage /></PrivateRoute>} />
          <Route path="/ai-match"      element={<PrivateRoute><AIMatchPage /></PrivateRoute>} />
          <Route path="/chatbot"       element={<PrivateRoute><ChatbotPage /></PrivateRoute>} />

          <Route path="/employer/dashboard" element={<EmployerRoute><EmployerDashboard /></EmployerRoute>} />
          <Route path="/employer/post-job"  element={<EmployerRoute><PostJobPage /></EmployerRoute>} />
          <Route path="/employer/post-job/:id" element={<EmployerRoute><PostJobPage /></EmployerRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: "'DM Sans', sans-serif", fontSize: 14 },
          }}
        />
      </Router>
    </AuthProvider>
  );
}
