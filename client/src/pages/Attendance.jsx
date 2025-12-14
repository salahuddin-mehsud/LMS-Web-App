import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api.js'
import Card from '../components/UI/Card.jsx'
import Button from '../components/UI/Button.jsx'
import Input from '../components/UI/Input.jsx'
import toast from 'react-hot-toast'
import { useLocation } from 'react-router-dom'

const Attendance = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [showMarkAttendance, setShowMarkAttendance] = useState(location.state?.showMarkForm || false)
  const [formData, setFormData] = useState({
    student: '',
    date: selectedDate,
    status: 'present',
    subject: '',
    remarks: ''
  })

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
      fetchAttendance()
      fetchStudents()
    }
  }, [user, selectedDate])

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/attendance?date=${selectedDate}`)
      console.log('API Response:', response.data)
      
      // FIX: Access the raw array from the response
      const attendanceData = response.data.data?.raw || []
      setAttendance(attendanceData)
    } catch (error) {
      console.error('Error fetching attendance:', error)
      toast.error('Failed to fetch attendance')
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students')
      setStudents(response.data.data.students || [])
    } catch (error) {
      console.error('Failed to fetch students:', error)
      toast.error('Failed to fetch students')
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
    
    // Validate required fields
    if (!formData.student || !formData.subject) {
      toast.error('Student and Subject are required')
      return
    }
    
    try {
      await api.post('/attendance', formData)
      toast.success('Attendance marked successfully')
      setShowMarkAttendance(false)
      setFormData({
        student: '',
        date: selectedDate,
        status: 'present',
        subject: '',
        remarks: ''
      })
      fetchAttendance()
    } catch (error) {
      console.error('Error marking attendance:', error)
      toast.error(error.response?.data?.message || 'Failed to mark attendance')
    }
  }

  const handleBulkAttendance = async (status) => {
    if (!window.confirm(`Mark all students as ${status}?`)) return
    
    try {
      const bulkData = students.map(student => ({
        student: student._id,
        status,
        subject: 'General',
        remarks: `Bulk marked as ${status}`
      }))

      await api.post('/attendance/bulk', {
        date: selectedDate,
        class: 'general',
        attendances: bulkData
      })
      
      toast.success(`All students marked as ${status}`)
      fetchAttendance()
    } catch (error) {
      console.error('Error marking bulk attendance:', error)
      toast.error('Failed to mark bulk attendance')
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
        <div className="text-gray-600">Loading attendance...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
          <p className="text-gray-600">Manage student attendance records</p>
        </div>
        <div className="flex space-x-3">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <Button onClick={() => setShowMarkAttendance(!showMarkAttendance)}>
            {showMarkAttendance ? 'Cancel' : '+ Mark Attendance'}
          </Button>
        </div>
      </div>

      {showMarkAttendance && (
        <Card title="Mark Attendance">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Student *
                </label>
                <select
                  name="student"
                  value={formData.student}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Student</option>
                  {students.map(student => (
                    <option key={student._id} value={student._id}>
                      {student.firstName} {student.lastName} - {student.admissionNumber}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="excused">Excused</option>
                </select>
              </div>
              
              <Input
                label="Subject *"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
              />
              
              <Input
                label="Remarks"
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
              />
            </div>

            <div className="flex space-x-3">
              <Button type="submit" variant="primary">
                Mark Attendance
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowMarkAttendance(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card
        title={`Attendance for ${selectedDate}`}
        subtitle={`Total Records: ${attendance.length}`}
        headerAction={
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="success"
              onClick={() => handleBulkAttendance('present')}
            >
              Mark All Present
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => handleBulkAttendance('absent')}
            >
              Mark All Absent
            </Button>
          </div>
        }
      >
        {/* FIX: Added safe mapping with optional chaining */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Remarks
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendance?.map((record) => (
                <tr key={record._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {record.student?.firstName} {record.student?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {record.student?.admissionNumber}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.student?.class?.className || record.class?.className || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(record.status)}`}>
                      {record.status?.toUpperCase() || 'UNKNOWN'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.subject || 'General'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.date ? new Date(record.date).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit',
                      hour12: true 
                    }) : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.remarks || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {attendance.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">📝</div>
            <p className="text-gray-500">No attendance records for this date</p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-700">
              {attendance.filter(a => a.status === 'present').length}
            </div>
            <div className="text-sm text-green-600">Present</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-700">
              {attendance.filter(a => a.status === 'absent').length}
            </div>
            <div className="text-sm text-red-600">Absent</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-700">
              {attendance.filter(a => a.status === 'late').length}
            </div>
            <div className="text-sm text-yellow-600">Late</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-700">
              {attendance.filter(a => a.status === 'excused').length}
            </div>
            <div className="text-sm text-blue-600">Excused</div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Attendance