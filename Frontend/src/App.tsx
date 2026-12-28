import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import AboutPage from './pages/About'
import AdminVacationsPage from './pages/AdminVacations'
import AiRecommendationPage from './pages/AiRecommendation'
import LoginPage from './pages/Login'
import McpChatPage from './pages/McpChat'
import RegisterPage from './pages/Register'
import ReportsPage from './pages/Reports'
import VacationFormPage from './pages/VacationForm'
import VacationsPage from './pages/Vacations'
import './App.css'

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <p className="page-status">Loading...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={user.role === 'admin' ? '/admin' : '/vacations'} replace />
}

export default function App() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/vacations"
            element={
              <ProtectedRoute role="user">
                <VacationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai"
            element={
              <ProtectedRoute>
                <AiRecommendationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mcp"
            element={
              <ProtectedRoute>
                <McpChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminVacationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/new"
            element={
              <ProtectedRoute role="admin">
                <VacationFormPage key="create" mode="create" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/edit/:vacationId"
            element={
              <ProtectedRoute role="admin">
                <VacationFormPage key="edit" mode="edit" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute role="admin">
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
