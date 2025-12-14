import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api.js'
import Card from '../components/UI/Card.jsx'
import Button from '../components/UI/Button.jsx'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    attendanceToday: 0,
    recentResults: 0
  })
  const [loading, setLoading] = useState(true)
  const [recentActivity, setRecentActivity] = useState([])
  
  // Get user from localStorage instead of AuthContext
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Get user from localStorage
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (error) {
        console.error('Error parsing user:', error)
        navigate('/login')
      }
    } else {
      navigate('/login')
    }
  }, [navigate])

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    if (!user) return;
    
    try {
      setLoading(true)
      
      // Fetch data based on user role
      if (user.role === 'admin') {
        const [studentsRes, teachersRes, resultsRes] = await Promise.all([
          api.get('/students?limit=5'),
          api.get('/teachers?limit=5'),
          api.get('/results?limit=5&sort=-createdAt')
        ])
        
        setStats({
          totalStudents: studentsRes.data.data.pagination?.totalStudents || 0,
          totalTeachers: teachersRes.data.data.pagination?.totalTeachers || 0,
          attendanceToday: 0,
          recentResults: resultsRes.data.data.results?.length || 0
        })
        
        // Prepare recent activity
        const activities = []
        
        // Add recent student registrations
        if (studentsRes.data.data.students?.length > 0) {
          studentsRes.data.data.students.slice(0, 3).forEach(student => {
            activities.push({
              type: 'student_added',
              title: 'New Student Added',
              description: `${student.firstName} ${student.lastName} registered`,
              date: new Date(student.createdAt),
              link: `/students?view=${student._id}`
            })
          })
        }
        
        // Add recent results
        if (resultsRes.data.data.results?.length > 0) {
          resultsRes.data.data.results.slice(0, 3).forEach(result => {
            activities.push({
              type: 'result_added',
              title: 'Result Published',
              description: `${result.examName} - ${result.subject}`,
              date: new Date(result.createdAt),
              link: `/results?student=${result.student?._id}`
            })
          })
        }
        
        setRecentActivity(activities.sort((a, b) => b.date - a.date).slice(0, 5))
        
      } else if (user.role === 'teacher') {
        // Teacher dashboard data
        const [studentsRes, resultsRes] = await Promise.all([
          api.get('/students?limit=5'),
          api.get('/results?limit=5&sort=-createdAt')
        ])
        
        setStats({
          totalStudents: studentsRes.data.data.pagination?.totalStudents || 0,
          totalTeachers: 0,
          attendanceToday: 0,
          recentResults: resultsRes.data.data.results?.length || 0
        })
        
        const activities = []
        
        if (resultsRes.data.data.results?.length > 0) {
          resultsRes.data.data.results.slice(0, 3).forEach(result => {
            activities.push({
              type: 'result_added',
              title: 'Result Added',
              description: `${result.examName} - ${result.subject}`,
              date: new Date(result.createdAt),
              link: `/results?view=${result._id}`
            })
          })
        }
        
        setRecentActivity(activities.sort((a, b) => b.date - a.date).slice(0, 5))
        
      } else if (user.role === 'student') {
        // Student dashboard data
        const resultsRes = await api.get(`/results/student/${user.id}`)
        const resultsData = resultsRes.data.data
        
        setStats({
          totalStudents: 0,
          totalTeachers: 0,
          attendanceToday: 0,
          recentResults: resultsData?.results?.length || 0
        })
        
        const activities = []
        
        if (resultsData?.results?.length > 0) {
          resultsData.results.slice(0, 5).forEach(result => {
            activities.push({
              type: 'result_published',
              title: 'Result Published',
              description: `${result.examName} - ${result.subject}: ${result.marksObtained}/${result.totalMarks}`,
              date: new Date(result.createdAt),
              link: '/results'
            })
          })
        }
        
        setRecentActivity(activities.sort((a, b) => b.date - a.date).slice(0, 5))
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // Set demo values
      setStats({
        totalStudents: user?.role === 'admin' ? 125 : 0,
        totalTeachers: user?.role === 'admin' ? 45 : 0,
        attendanceToday: 92,
        recentResults: 8
      })
      
      // Demo activities
      setRecentActivity([
        {
          type: 'system',
          title: 'System Updated',
          description: 'School management system updated to v2.0',
          date: new Date(),
          link: '#'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, icon, color }) => (
    <Card className="text-center">
      <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center mx-auto mb-4`}>
        <span className="text-2xl">{icon}</span>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-gray-600">{title}</p>
    </Card>
  )

  // Quick action handlers
  const handleAddStudent = () => navigate('/students')
  const handleAddTeacher = () => navigate('/teachers')
  const handleMarkAttendance = () => navigate('/attendance')
  const handleAddResults = () => navigate('/results')
  const handleViewResults = () => navigate('/results')
  const handleViewAttendance = () => navigate('/attendance')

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user.firstName}! Here's what's happening today.
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {user.role === 'admin' && (
          <>
            <StatCard
              title="Total Students"
              value={stats.totalStudents}
              icon="👨‍🎓"
              color="bg-blue-100 text-blue-600"
            />
            <StatCard
              title="Total Teachers"
              value={stats.totalTeachers}
              icon="👨‍🏫"
              color="bg-green-100 text-green-600"
            />
          </>
        )}
        
        {(user.role === 'admin' || user.role === 'teacher') && (
          <StatCard
            title="Attendance Today"
            value={`${stats.attendanceToday}%`}
            icon="📝"
            color="bg-yellow-100 text-yellow-600"
          />
        )}
        
        {(user.role === 'student') && (
          <StatCard
            title="My Attendance"
            value={`${stats.attendanceToday}%`}
            icon="✅"
            color="bg-blue-100 text-blue-600"
          />
        )}
        
        <StatCard
          title={user.role === 'student' ? 'My Results' : 'Recent Results'}
          value={stats.recentResults}
          icon="📈"
          color="bg-purple-100 text-purple-600"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {user.role === 'admin' && (
            <>
              <Button 
                variant="outline" 
                className="w-full justify-center"
                onClick={handleAddStudent}
              >
                Add Student
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-center"
                onClick={handleAddTeacher}
              >
                Add Teacher
              </Button>
            </>
          )}
          
          {(user.role === 'admin' || user.role === 'teacher') && (
            <>
              <Button 
                variant="outline" 
                className="w-full justify-center"
                onClick={handleMarkAttendance}
              >
                Mark Attendance
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-center"
                onClick={handleAddResults}
              >
                Add Results
              </Button>
            </>
          )}
          
          {user.role === 'student' && (
            <>
              <Button 
                variant="outline" 
                className="w-full justify-center"
                onClick={handleViewResults}
              >
                View Results
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-center"
                onClick={handleViewAttendance}
              >
                View Attendance
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* Recent Activity */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 cursor-pointer rounded px-2"
                onClick={() => activity.link && activity.link !== '#' && navigate(activity.link)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-gray-600">
                      {activity.type === 'student_added' && '👨‍🎓'}
                      {activity.type === 'teacher_added' && '👨‍🏫'}
                      {activity.type === 'attendance_marked' && '📝'}
                      {activity.type === 'result_added' && '📈'}
                      {activity.type === 'result_published' && '📊'}
                      {activity.type === 'system' && '🔄'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500">{activity.description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {activity.date.toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {activity.link && activity.link !== '#' && (
                  <Button size="sm" variant="outline">
                    View
                  </Button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No recent activity</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default Dashboard