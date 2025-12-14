import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Layout from './Layout.jsx'

const ProtectedLayout = ({ children, allowedRoles = [] }) => {
  const [isChecking, setIsChecking] = useState(true)
  const location = useLocation()
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsChecking(false)
    }, 200)
    
    return () => clearTimeout(timer)
  }, [])
  
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }
  
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  
  if (!token || !userStr) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  
  let user
  try {
    user = JSON.parse(userStr)
  } catch {
    localStorage.clear()
    return <Navigate to="/login" replace />
  }
  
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
  
  return children ? children : (
    <Layout>
      <Outlet />
    </Layout>
  )
}

export default ProtectedLayout