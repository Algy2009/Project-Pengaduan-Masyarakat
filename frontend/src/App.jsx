import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import LaporanList from './pages/LaporanList'
import LaporanForm from './pages/LaporanForm'
import LaporanDetail from './pages/LaporanDetail'
import Kategori from './pages/Kategori'
import UserManagement from './pages/UserManagement'
import Profile from './pages/Profile'
import LandingPage from './pages/LandingPage'  // ← HAPUS KURUNG KURAWAL!
import ProtectedRoute from './components/ProtectedRoute'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

export default function App() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/"         element={<LandingPage />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/laporan"   element={<ProtectedRoute><LaporanList /></ProtectedRoute>} />
      <Route path="/laporan/buat" element={<ProtectedRoute roles={['user']}><LaporanForm /></ProtectedRoute>} />
      <Route path="/laporan/:id/edit" element={<ProtectedRoute roles={['user']}><LaporanForm /></ProtectedRoute>} />
      <Route path="/laporan/:id" element={<ProtectedRoute><LaporanDetail /></ProtectedRoute>} />
      <Route path="/kategori" element={<ProtectedRoute roles={['admin','super_admin']}><Kategori /></ProtectedRoute>} />
      <Route path="/users"    element={<ProtectedRoute roles={['super_admin']}><UserManagement /></ProtectedRoute>} />
      <Route path="/profil"   element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
    </Routes>
  )
}