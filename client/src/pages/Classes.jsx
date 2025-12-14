import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api.js'
import Card from '../components/UI/Card.jsx'
import Button from '../components/UI/Button.jsx'
import Input from '../components/UI/Input.jsx'
import toast from 'react-hot-toast'

const Classes = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [formData, setFormData] = useState({
    className: '',
    section: '',
    academicYear: new Date().getFullYear().toString(),
    classTeacher: '',
    capacity: 40,
    roomNumber: '',
    schedule: ''
  })

  useEffect(() => {
    // Get user from localStorage
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr)
        setUser(parsedUser)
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
      fetchClasses()
    }
  }, [user])

  const fetchClasses = async () => {
    try {
      setLoading(true)
      
      if (user.role === 'student') {
        // Student: fetch only their class
        const response = await api.get('/classes/student/my-class')
        if (response.data.data) {
          setClasses([response.data.data]) // Wrap in array for consistency
        }
      } else {
        // Admin/Teacher: fetch all classes
        const response = await api.get('/classes')
        setClasses(response.data.data || [])
        
        // Only fetch teachers for admin/teacher (not for students)
        if (user.role !== 'student') {
          fetchTeachers()
        }
      }
    } catch (error) {
      console.error('Error fetching classes:', error)
      if (error.response?.status === 404 && user.role === 'student') {
        toast.error('You are not assigned to any class')
        setClasses([])
      } else {
        toast.error('Failed to fetch classes')
      }
    } finally {
      setLoading(false)
    }
  }

  const fetchTeachers = async () => {
    if (user.role === 'student') {
      return // Students don't need teachers list
    }
    
    try {
      const response = await api.get('/teachers/all')
      setTeachers(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch teachers:', error)
      // Don't show error for students
      if (user.role !== 'student') {
        toast.error('Failed to fetch teachers')
      }
    }
  }

  // ... rest of the component remains the same, but conditionally render based on role

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (user.role === 'student') {
      toast.error('Students cannot create or edit classes')
      return
    }
    
    try {
      if (editingClass) {
        await api.put(`/classes/${editingClass._id}`, formData)
        toast.success('Class updated successfully')
      } else {
        await api.post('/classes', formData)
        toast.success('Class created successfully')
      }
      
      setShowForm(false)
      setEditingClass(null)
      setFormData({
        className: '',
        section: '',
        academicYear: new Date().getFullYear().toString(),
        classTeacher: '',
        capacity: 40,
        roomNumber: '',
        schedule: ''
      })
      
      fetchClasses()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  // For students, render a simplified view
  const renderStudentView = () => {
    if (classes.length === 0) {
      return (
        <Card>
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">🏫</div>
            <p className="text-gray-500">You are not assigned to any class</p>
            <p className="text-sm text-gray-400 mt-2">
              Please contact your administrator
            </p>
          </div>
        </Card>
      )
    }

    const studentClass = classes[0]
    
    return (
      <Card>
        <div className="space-y-6">
          {/* Class Header */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {studentClass.className} - {studentClass.section}
                </h2>
                <p className="text-gray-600">Academic Year: {studentClass.academicYear}</p>
                {studentClass.roomNumber && (
                  <p className="text-gray-600">Room: {studentClass.roomNumber}</p>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Class Strength</div>
                <div className="text-2xl font-bold">
                  {studentClass.currentStrength}/{studentClass.capacity}
                </div>
              </div>
            </div>
          </div>

          {/* Class Teacher */}
          {studentClass.classTeacher && (
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Class Teacher</h3>
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">
                    {studentClass.classTeacher.firstName?.charAt(0)}{studentClass.classTeacher.lastName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium">
                    {studentClass.classTeacher.firstName} {studentClass.classTeacher.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{studentClass.classTeacher.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Subjects */}
          {studentClass.subjects && studentClass.subjects.length > 0 && (
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Subjects</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {studentClass.subjects.map((subject, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{subject.name || subject}</span>
                      {subject.teacher && (
                        <span className="text-sm text-gray-500">
                          Teacher: {subject.teacher.firstName}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Schedule */}
          {studentClass.schedule && (
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Class Schedule</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">{studentClass.schedule}</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    )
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
        <div className="text-gray-600">Loading classes...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user.role === 'student' ? 'My Class' : 'Classes'}
          </h1>
          <p className="text-gray-600">
            {user.role === 'student' 
              ? 'View your class information' 
              : 'Manage class information'
            }
          </p>
        </div>
        
        {/* Only show add button for admin */}
        {user.role === 'admin' && (
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Class'}
          </Button>
        )}
      </div>

      {/* Show form only for admin */}
      {showForm && user.role === 'admin' && (
        <Card title={editingClass ? 'Edit Class' : 'Add New Class'}>
          {/* ... keep existing form ... */}
        </Card>
      )}

      {/* Conditionally render based on role */}
      {user.role === 'student' ? (
        renderStudentView()
      ) : (
        <Card>
          {/* Admin/Teacher view of all classes */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              {/* ... keep existing table ... */}
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

export default Classes