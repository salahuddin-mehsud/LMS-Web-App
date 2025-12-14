import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Login from '../pages/Login.jsx'
import Register from '../pages/Register.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import Students from '../pages/Students.jsx'
import Teachers from '../pages/Teachers.jsx'
import Attendance from '../pages/Attendance.jsx'
import Results from '../pages/Results.jsx'

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" />
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />
  }
  
  return children
}

const AppRouter = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <Routes>
      {!user ? (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </>
      ) : (
        <>
          <Route path="/dashboard" element={
            <PrivateRoute allowedRoles={['student', 'teacher', 'admin']}>
              <Dashboard />
            </PrivateRoute>
          } />
          
          <Route path="/students" element={
            <PrivateRoute allowedRoles={['admin', 'teacher']}>
              <Students />
            </PrivateRoute>
          } />
          
          <Route path="/teachers" element={
            <PrivateRoute allowedRoles={['admin']}>
              <Teachers />
            </PrivateRoute>
          } />
          
          <Route path="/attendance" element={
            <PrivateRoute allowedRoles={['admin', 'teacher']}>
              <Attendance />
            </PrivateRoute>
          } />
          
          <Route path="/results" element={
            <PrivateRoute allowedRoles={['admin', 'teacher', 'student']}>
              <Results />
            </PrivateRoute>
          } />
          
          <Route path="/login" element={<Navigate to="/dashboard" />} />
          <Route path="/register" element={<Navigate to="/dashboard" />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </>
      )}
    </Routes>
  )
}

export default AppRouter