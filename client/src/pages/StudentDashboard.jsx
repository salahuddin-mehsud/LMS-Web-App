import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api.js'
import Card from '../components/UI/Card.jsx'
import Button from '../components/UI/Button.jsx'
import toast from 'react-hot-toast'

const StudentDashboard = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [studentData, setStudentData] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [results, setResults] = useState([])
  const [stats, setStats] = useState({
    attendancePercentage: 0,
    totalExams: 0,
    averagePercentage: 0,
    recentAttendance: []
  })

  useEffect(() => {
    // Get user from localStorage
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr)
        setUser(parsedUser)
        if (parsedUser.role !== 'student') {
          // Redirect to appropriate dashboard
          if (parsedUser.role === 'admin') {
            navigate('/dashboard')
          } else if (parsedUser.role === 'teacher') {
            navigate('/teacher-dashboard')
          }
          return
        }
      } catch (error) {
        console.error('Error parsing user:', error)
        navigate('/login')
      }
    } else {
      navigate('/login')
    }
  }, [navigate])

  useEffect(() => {
    if (user && user.role === 'student') {
      fetchStudentData()
      fetchStudentAttendance()
      fetchStudentResults()
    }
  }, [user])

  const fetchStudentData = async () => {
    try {
      setLoading(true)
      // Get student profile
      const response = await api.get(`/students/${user.id}`)
      setStudentData(response.data.data)
    } catch (error) {
      console.error('Error fetching student data:', error)
      toast.error('Failed to load student data')
    }
  }

  const fetchStudentAttendance = async () => {
    try {
      // Get last 30 days attendance
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 30)
      const endDate = new Date()

      const response = await api.get(
        `/attendance/student/${user.id}?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      )
      
      if (response.data.data?.attendance) {
        setAttendance(response.data.data.attendance)
        
        // Calculate attendance percentage
        const attendanceList = response.data.data.attendance
        const totalDays = attendanceList.length
        const presentDays = attendanceList.filter(a => a.status === 'present').length
        const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0
        
        setStats(prev => ({
          ...prev,
          attendancePercentage: Math.round(attendancePercentage),
          recentAttendance: attendanceList.slice(0, 5)
        }))
      }
    } catch (error) {
      console.error('Error fetching attendance:', error)
    }
  }

  const fetchStudentResults = async () => {
    try {
      const response = await api.get(`/results/student/${user.id}`)
      if (response.data.data?.results) {
        setResults(response.data.data.results)
        
        // Calculate stats
        const resultsList = response.data.data.results
        const totalExams = resultsList.length
        const totalPercentage = resultsList.reduce((sum, result) => sum + result.percentage, 0)
        const averagePercentage = totalExams > 0 ? totalPercentage / totalExams : 0
        
        setStats(prev => ({
          ...prev,
          totalExams,
          averagePercentage: Math.round(averagePercentage * 100) / 100
        }))
      }
    } catch (error) {
      console.error('Error fetching results:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGradeColor = (grade) => {
    switch(grade) {
      case 'A+':
      case 'A': return 'text-green-600'
      case 'B+':
      case 'B': return 'text-blue-600'
      case 'C': return 'text-yellow-600'
      case 'D': return 'text-orange-600'
      case 'F': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'present': return 'bg-green-100 text-green-800'
      case 'absent': return 'bg-red-100 text-red-800'
      case 'late': return 'bg-yellow-100 text-yellow-800'
      case 'excused': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading user data...</div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.firstName}!
            </h1>
            <p className="text-gray-600 mt-2">
              Student Dashboard - Track your academic progress
            </p>
          </div>
          
          {studentData?.class && (
            <div className="mt-4 md:mt-0">
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-700">
                    Class: {studentData.class.className} - {studentData.class.section}
                  </p>
                  <p className="text-sm text-gray-500">
                    Admission No: {studentData.admissionNumber}
                  </p>
                  {studentData.academicYear && (
                    <p className="text-sm text-gray-500">
                      Academic Year: {studentData.academicYear}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Attendance</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.attendancePercentage}%
              </p>
            </div>
            <div className="text-blue-500 text-3xl">📊</div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${Math.min(stats.attendancePercentage, 100)}%` }}
              ></div>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-r from-green-50 to-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Exams</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.totalExams}
              </p>
            </div>
            <div className="text-green-500 text-3xl">📝</div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Completed this term
          </p>
        </Card>

        <Card className="p-6 bg-gradient-to-r from-purple-50 to-purple-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Average Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.averagePercentage}%
              </p>
            </div>
            <div className="text-purple-500 text-3xl">📈</div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Overall performance
          </p>
        </Card>

        <Card className="p-6 bg-gradient-to-r from-yellow-50 to-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Profile Status</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                Active
              </p>
            </div>
            <div className="text-yellow-500 text-3xl">👨‍🎓</div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Student Account
          </p>
        </Card>
      </div>

      {/* Recent Results and Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Results */}
        <Card title="Recent Exam Results">
          <div className="space-y-4">
            {results.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">📊</div>
                <p className="text-gray-500">No exam results available</p>
                <p className="text-sm text-gray-400 mt-2">
                  Results will appear here once published by your teacher
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.slice(0, 5).map((result) => (
                  <div 
                    key={result._id} 
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {result.examName} - {result.subject}
                      </h4>
                      <p className="text-sm text-gray-500 capitalize">
                        {result.examType} • {new Date(result.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-3">
                        <span className={`text-lg font-bold ${getGradeColor(result.grade)}`}>
                          {result.grade}
                        </span>
                        <div className="text-right">
                          <p className="font-medium">
                            {result.marksObtained}/{result.totalMarks}
                          </p>
                          <p className="text-sm font-bold text-gray-700">
                            {result.percentage?.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {results.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/results')}
                >
                  View All Results
                </Button>
              </div>
            )}
          </div>
        </Card>

        {/* Recent Attendance */}
        <Card title="Recent Attendance">
          <div className="space-y-4">
            {attendance.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">📅</div>
                <p className="text-gray-500">No attendance records available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentAttendance.map((record) => (
                  <div 
                    key={record._id} 
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {record.subject || 'General'}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {new Date(record.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                      {record.remarks && (
                        <p className="text-xs text-gray-400 mt-1">
                          {record.remarks}
                        </p>
                      )}
                    </div>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(record.status)}`}>
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            
            {attendance.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/attendance')}
                >
                  View Attendance Report
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Performance Summary */}
      {results.length > 0 && (
        <Card title="Performance Summary">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">
                {results.filter(r => r.percentage >= 75).length}
              </div>
              <div className="text-sm text-blue-600">Excellent (A/A+)</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">
                {results.filter(r => r.percentage >= 50 && r.percentage < 75).length}
              </div>
              <div className="text-sm text-green-600">Good (B/C)</div>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-700">
                {results.filter(r => r.percentage >= 33 && r.percentage < 50).length}
              </div>
              <div className="text-sm text-yellow-600">Needs Improvement (D)</div>
            </div>
            
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-700">
                {results.filter(r => r.percentage < 33).length}
              </div>
              <div className="text-sm text-red-600">Failed (F)</div>
            </div>
          </div>

          {/* Subject-wise Performance */}
          <div className="mt-6">
            <h4 className="font-medium text-gray-900 mb-4">Subject-wise Performance</h4>
            <div className="space-y-4">
              {Object.entries(
                results.reduce((acc, result) => {
                  if (!acc[result.subject]) {
                    acc[result.subject] = []
                  }
                  acc[result.subject].push(result.percentage)
                  return acc
                }, {})
              ).map(([subject, percentages]) => {
                const avgPercentage = percentages.reduce((a, b) => a + b, 0) / percentages.length
                return (
                  <div key={subject} className="flex items-center justify-between">
                    <span className="font-medium">{subject}</span>
                    <div className="flex items-center space-x-4">
                      <div className="w-48 bg-gray-200 rounded-full h-2.5">
                        <div 
                          className={`h-2.5 rounded-full ${
                            avgPercentage >= 75 ? 'bg-green-600' :
                            avgPercentage >= 50 ? 'bg-blue-600' :
                            avgPercentage >= 33 ? 'bg-yellow-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${Math.min(avgPercentage, 100)}%` }}
                        ></div>
                      </div>
                      <span className={`font-bold ${
                        avgPercentage >= 75 ? 'text-green-600' :
                        avgPercentage >= 50 ? 'text-blue-600' :
                        avgPercentage >= 33 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {avgPercentage.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

export default StudentDashboard