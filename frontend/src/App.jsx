import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { AuthProvider, useAuth } from './context/AuthContext'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SurveysPage from './pages/SurveysPage'
import SurveyDetailsPage from './pages/SurveyDetailsPage'
import ProfilePage from './pages/ProfilePage'

function Protected({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-state"><span className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/surveys" replace />
  return children
}

function AppRoutes() {
  return <Layout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/surveys" element={<SurveysPage />} />
    <Route path="/surveys/:id" element={<SurveyDetailsPage />} />
    <Route path="/my-surveys" element={<Protected roles={['creator','admin']}><SurveysPage manage /></Protected>} />
    <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Layout>
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}
