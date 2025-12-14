import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api.js'
import Card from '../components/UI/Card.jsx'
import Button from '../components/UI/Button.jsx'
import Input from '../components/UI/Input.jsx'
import toast from 'react-hot-toast'

const Profile = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [studentData, setStudentData] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
    parentName: '',
    parentPhone: ''
  })

  useEffect(() => {
    // Get user from localStorage
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr)
        setUser(parsedUser)
        if (parsedUser.role !== 'student') {
          navigate(parsedUser.role === 'admin' ? '/dashboard' : '/teacher-dashboard')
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
    }
  }, [user])

  const fetchStudentData = async () => {
    try {
      setLoading(true)
      // Get student profile with more details
      const response = await api.get(`/students/${user.id}`)
      const student = response.data.data
      setStudentData(student)
      
      // Set form data
      setFormData({
        phone: student.phone || '',
        address: student.address || '',
        parentName: student.parentName || '',
        parentPhone: student.parentPhone || ''
      })
    } catch (error) {
      console.error('Error fetching student data:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      // Update only allowed fields for students
      await api.put(`/students/${user.id}`, formData)
      toast.success('Profile updated successfully')
      setIsEditing(false)
      fetchStudentData() // Refresh data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    }
  }

  const handleChangePassword = () => {
    // Implement password change modal or redirect
    toast('Password change feature coming soon!')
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
        <div className="text-gray-600">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600">Manage your personal information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Summary */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <div className="flex flex-col items-center text-center p-6">
              {/* Profile Picture */}
              <div className="mb-4">
                {studentData?.profileImage ? (
                  <img
                    src={studentData.profileImage}
                    alt="Profile"
                    className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="h-32 w-32 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 flex items-center justify-center border-4 border-white shadow-lg">
                    <span className="text-4xl font-bold text-blue-600">
                      {studentData?.firstName?.charAt(0)}{studentData?.lastName?.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              
              <h2 className="text-xl font-bold text-gray-900">
                {studentData?.firstName} {studentData?.lastName}
              </h2>
              <p className="text-gray-600">{studentData?.email}</p>
              
              <div className="mt-4">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  Student
                </span>
              </div>
              
              {/* Stats */}
              <div className="mt-6 grid grid-cols-2 gap-4 w-full">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">A</p>
                  <p className="text-xs text-gray-500">Current Grade</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">94%</p>
                  <p className="text-xs text-gray-500">Attendance</p>
                </div>
              </div>
              
              <Button
                onClick={handleChangePassword}
                className="w-full mt-6"
                variant="outline"
              >
                Change Password
              </Button>
            </div>
          </Card>

          {/* Academic Info Card */}
          <Card title="Academic Information">
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-500">Admission Number</label>
                <p className="font-medium">{studentData?.admissionNumber}</p>
              </div>
              
              {studentData?.class && (
                <div>
                  <label className="text-sm text-gray-500">Class & Section</label>
                  <p className="font-medium">
                    {studentData.class.className} - {studentData.class.section}
                  </p>
                </div>
              )}
              
              {studentData?.academicYear && (
                <div>
                  <label className="text-sm text-gray-500">Academic Year</label>
                  <p className="font-medium">{studentData.academicYear}</p>
                </div>
              )}
              
              <div>
                <label className="text-sm text-gray-500">Enrollment Date</label>
                <p className="font-medium">
                  {studentData?.enrollmentDate 
                    ? new Date(studentData.enrollmentDate).toLocaleDateString()
                    : 'Not available'}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Profile Details */}
        <div className="lg:col-span-2">
          <Card 
            title="Personal Information"
            headerAction={
              <Button
                size="sm"
                variant={isEditing ? "danger" : "outline"}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </Button>
            }
          >
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900">
                        {studentData?.firstName} {studentData?.lastName}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900">{studentData?.email}</p>
                      <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
                    </div>
                  </div>
                  
                  <Input
                    label="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900">
                        {studentData?.dateOfBirth 
                          ? new Date(studentData.dateOfBirth).toLocaleDateString()
                          : 'Not provided'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
                    </div>
                  </div>
                  
                  <Input
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your address"
                  />
                </div>
                
                {/* Parent Information */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Parent Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Parent Name"
                      name="parentName"
                      value={formData.parentName}
                      onChange={handleChange}
                      placeholder="Enter parent name"
                    />
                    
                    <Input
                      label="Parent Phone"
                      name="parentPhone"
                      value={formData.parentPhone}
                      onChange={handleChange}
                      placeholder="Enter parent phone number"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <Button type="submit" variant="primary">
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false)
                      setFormData({
                        phone: studentData?.phone || '',
                        address: studentData?.address || '',
                        parentName: studentData?.parentName || '',
                        parentPhone: studentData?.parentPhone || ''
                      })
                    }}
                  >
                    Discard Changes
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm text-gray-500">Full Name</label>
                    <p className="font-medium">
                      {studentData?.firstName} {studentData?.lastName}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-500">Email Address</label>
                    <p className="font-medium">{studentData?.email}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-500">Phone Number</label>
                    <p className="font-medium">{studentData?.phone || 'Not provided'}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-500">Date of Birth</label>
                    <p className="font-medium">
                      {studentData?.dateOfBirth 
                        ? new Date(studentData.dateOfBirth).toLocaleDateString()
                        : 'Not provided'}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-500">Address</label>
                    <p className="font-medium">{studentData?.address || 'Not provided'}</p>
                  </div>
                </div>
                
                {/* Parent Information */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Parent Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-gray-500">Parent Name</label>
                      <p className="font-medium">
                        {studentData?.parentName || 'Not provided'}
                      </p>
                    </div>
                    
                    <div>
                      <label className="text-sm text-gray-500">Parent Phone</label>
                      <p className="font-medium">
                        {studentData?.parentPhone || 'Not provided'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
          
          {/* Subjects Card */}
          <Card title="Subjects" className="mt-6">
            <div className="space-y-4">
              {studentData?.subjects?.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {studentData.subjects.map((subject, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 rounded-lg font-medium"
                    >
                      {subject}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-4xl mb-4">📚</div>
                  <p className="text-gray-500">No subjects assigned</p>
                  <p className="text-sm text-gray-400 mt-2">
                    Subjects will be assigned by your class teacher
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Profile