import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import TeacherDashboard from './pages/TeacherDashboard.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import Students from './pages/Students.jsx'
import Teachers from './pages/Teachers.jsx'
import Attendance from './pages/Attendance.jsx'
import Results from './pages/Results.jsx'
import Classes from './pages/Classes.jsx'
import Profile from './pages/Profile.jsx'

// Simple auth check component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  // Check localStorage directly
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  
  if (!token || !userStr) {
    return <Navigate to="/login" replace />
  }
  
  try {
    const user = JSON.parse(userStr)
    
    // Check role permissions
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard
      if (user.role === 'admin') {
        return <Navigate to="/dashboard" replace />
      } else if (user.role === 'teacher') {
        return <Navigate to="/teacher-dashboard" replace />
      } else if (user.role === 'student') {
        return <Navigate to="/student-dashboard" replace />
      }
      return <Navigate to="/login" replace />
    }
    
    return children
  } catch {
    localStorage.clear()
    return <Navigate to="/login" replace />
  }
}

// Role-based redirect component
const RoleRedirect = () => {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  
  if (!token || !userStr) {
    return <Navigate to="/login" replace />
  }
  
  try {
    const user = JSON.parse(userStr)
    
    if (user.role === 'admin') {
      return <Navigate to="/dashboard" replace />
    } else if (user.role === 'teacher') {
      return <Navigate to="/teacher-dashboard" replace />
    } else if (user.role === 'student') {
      return <Navigate to="/student-dashboard" replace />
    }
  } catch {
    return <Navigate to="/login" replace />
  }
  
  return <Navigate to="/login" replace />
}

function App() {
  return (
    <Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={
  <ProtectedRoute allowedRoles={['student']}>
    <Layout>
      <Profile />
    </Layout>
  </ProtectedRoute>
} />
        
        {/* Root redirects based on role */}
        <Route path="/" element={<RoleRedirect />} />
        
        {/* ALL PROTECTED ROUTES - ALL wrapped with Layout */}
        
        {/* Admin Dashboard */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Teacher Dashboard */}
        <Route path="/teacher-dashboard" element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <Layout>
              <TeacherDashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Student Dashboard */}
        <Route path="/student-dashboard" element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout>
              <StudentDashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Other protected routes */}
        <Route path="/students" element={
          <ProtectedRoute allowedRoles={['admin', 'teacher']}>
            <Layout>
              <Students />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/teachers" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <Teachers />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/attendance" element={
          <ProtectedRoute allowedRoles={['admin', 'teacher']}>
            <Layout>
              <Attendance />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/results" element={
          <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
            <Layout>
              <Results />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/classes" element={
          <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
            <Layout>
              <Classes />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  )
}

export default App