import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Assessment from './pages/Assessment';
import DepressionTest from './pages/DepressionTest';
import AnxietyTest from './pages/AnxietyTest';
import MoodTest from './pages/MoodTest';
import Symptoms from './pages/Symptoms';
import Chatbot from './pages/Chatbot';
import Doctors from './pages/Doctors';
import FutureMood from './pages/FutureMood';

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { isLoggedIn } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login"    element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={isLoggedIn ? <Navigate to="/dashboard" /> : <Register />} />

        {/* Protected routes with Navbar */}
        <Route path="/*" element={
          <ProtectedRoute>
            <>
              <Navbar />
              <main style={{ position: 'relative', zIndex: 1 }}>
                <Routes>
                  <Route path="/"                element={<Home />} />
                  <Route path="/dashboard"       element={<Dashboard />} />
                  <Route path="/assessment"      element={<Assessment />} />
                  <Route path="/depression-test" element={<DepressionTest />} />
                  <Route path="/anxiety-test"    element={<AnxietyTest />} />
                  <Route path="/mood-test"       element={<MoodTest />} />
                  <Route path="/symptoms"        element={<Symptoms />} />
                  <Route path="/chatbot"         element={<Chatbot />} />
                  <Route path="/doctors"         element={<Doctors />} />
                  <Route path="/future-mood"     element={<FutureMood />} />
                  <Route path="*"                element={<Navigate to="/dashboard" />} />
                </Routes>
              </main>
            </>
          </ProtectedRoute>
        } />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
