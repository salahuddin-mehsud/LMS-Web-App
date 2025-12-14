import React, { useEffect } from 'react';
import Card from '../components/UI/Card.jsx';

const TeacherDashboard = () => {
  // Check localStorage directly
  useEffect(() => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    
    if (!token || !userStr) {
      window.location.href = '/login'
      return
    }
    
    try {
      const user = JSON.parse(userStr)
      if (user.role !== 'teacher') {
        window.location.href = '/login'
      }
    } catch {
      window.location.href = '/login'
    }
  }, [])
  
  // Get user from localStorage
  const userStr = localStorage.getItem('user')
  let user = null
  
  try {
    user = userStr ? JSON.parse(userStr) : null
  } catch {
    user = null
  }
  
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Teacher Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back, Teacher {user?.firstName} {user?.lastName}!
        </p>
        <p className="text-sm text-gray-500">Email: {user?.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">My Classes</h3>
          <div className="space-y-2">
            {['10-A Mathematics', '10-B Mathematics', '11-A Physics'].map((cls, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded hover:bg-gray-100 cursor-pointer">
                {cls}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Today's Schedule</h3>
          <div className="space-y-3">
            <div className="flex justify-between p-3 bg-blue-50 rounded">
              <span>9:00 AM - Math</span>
              <span className="font-semibold">10-A</span>
            </div>
            <div className="flex justify-between p-3 bg-green-50 rounded">
              <span>11:00 AM - Physics</span>
              <span className="font-semibold">11-A</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <button className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded">
              📝 Mark Attendance
            </button>
            <button className="w-full text-left p-3 bg-green-50 hover:bg-green-100 rounded">
              📊 Enter Grades
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default TeacherDashboard