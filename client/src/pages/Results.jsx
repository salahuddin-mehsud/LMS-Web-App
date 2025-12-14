import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api.js'
import Card from '../components/UI/Card.jsx'
import Button from '../components/UI/Button.jsx'
import Input from '../components/UI/Input.jsx'
import toast from 'react-hot-toast'
import useLocalStorageUser from '../hooks/useLocalStorageUser.js'

const Results = () => {
  const { user, loading: userLoading } = useLocalStorageUser()
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingResult, setEditingResult] = useState(null)
  const [filters, setFilters] = useState({
    class: '',
    subject: '',
    examType: '',
    published: ''
  })
  const [formData, setFormData] = useState({
    student: '',
    examType: 'midterm',
    examName: '',
    subject: '',
    marksObtained: '',
    totalMarks: '',
    remarks: ''
  })

  useEffect(() => {
    if (user) {
      fetchResults()
      if (user.role !== 'student') {
        fetchStudents()
        fetchClasses()
      }
    }
  }, [user])

  useEffect(() => {
    if (user && user.role !== 'student') {
      fetchFilteredResults()
    }
  }, [filters, user])

  const fetchResults = async () => {
    try {
      setLoading(true)
      let response
      
      if (user.role === 'student') {
        response = await api.get(`/results/student/${user.id}`)
        setResults(response.data.data.results || [])
      } else {
        response = await api.get('/results')
        setResults(response.data.data.results || [])
      }
    } catch (error) {
      toast.error('Failed to fetch results')
    } finally {
      setLoading(false)
    }
  }

  const fetchFilteredResults = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.class) params.append('class', filters.class)
      if (filters.subject) params.append('subject', filters.subject)
      if (filters.examType) params.append('examType', filters.examType)
      if (filters.published) params.append('published', filters.published)
      
      const queryString = params.toString()
      const url = queryString ? `/results?${queryString}` : '/results'
      
      const response = await api.get(url)
      setResults(response.data.data.results || [])
    } catch (error) {
      toast.error('Failed to fetch filtered results')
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

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes/active')
      setClasses(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch classes:', error)
      toast.error('Failed to fetch classes')
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editingResult) {
        await api.put(`/results/${editingResult._id}`, formData)
        toast.success('Result updated successfully')
      } else {
        await api.post('/results', formData)
        toast.success('Result added successfully')
      }
      
      setShowForm(false)
      setEditingResult(null)
      setFormData({
        student: '',
        examType: 'midterm',
        examName: '',
        subject: '',
        marksObtained: '',
        totalMarks: '',
        remarks: ''
      })
      
      fetchFilteredResults()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (result) => {
    setEditingResult(result)
    setFormData({
      student: result.student._id,
      examType: result.examType,
      examName: result.examName,
      subject: result.subject,
      marksObtained: result.marksObtained,
      totalMarks: result.totalMarks,
      remarks: result.remarks || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this result?')) return
    
    try {
      await api.delete(`/results/${id}`)
      toast.success('Result deleted successfully')
      fetchFilteredResults()
    } catch (error) {
      toast.error('Failed to delete result')
    }
  }

  const handlePublish = async (examName) => {
    if (!window.confirm(`Publish all results for ${examName}?`)) return
    
    try {
      await api.put(`/results/publish/${examName}`)
      toast.success('Results published successfully')
      fetchFilteredResults()
    } catch (error) {
      toast.error('Failed to publish results')
    }
  }

  const clearFilters = () => {
    setFilters({
      class: '',
      subject: '',
      examType: '',
      published: ''
    })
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

  if (userLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading user data...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect in hook
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading results...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user.role === 'student' ? 'My Results' : 'Results Management'}
          </h1>
          <p className="text-gray-600">
            {user.role === 'student' 
              ? 'View your academic performance' 
              : 'Manage student exam results'
            }
          </p>
        </div>
        {user.role !== 'student' && (
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Result'}
          </Button>
        )}
      </div>

      {/* Filters for Teachers/Admins */}
      {user.role !== 'student' && (
        <Card title="Filters">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Class
              </label>
              <select
                name="class"
                value={filters.class}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Classes</option>
                {classes.map(cls => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <Input
                name="subject"
                value={filters.subject}
                onChange={handleFilterChange}
                placeholder="Filter by subject"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exam Type
              </label>
              <select
                name="examType"
                value={filters.examType}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Types</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
                <option value="quiz">Quiz</option>
                <option value="assignment">Assignment</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="published"
                value={filters.published}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Status</option>
                <option value="true">Published</option>
                <option value="false">Draft</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
            >
              Clear Filters
            </Button>
          </div>
        </Card>
      )}

      {showForm && user.role !== 'student' && (
        <Card title={editingResult ? 'Edit Result' : 'Add New Result'}>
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
                      {student.class && ` (${student.class.className} ${student.class.section})`}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Exam Type
                </label>
                <select
                  name="examType"
                  value={formData.examType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="midterm">Midterm</option>
                  <option value="final">Final</option>
                  <option value="quiz">Quiz</option>
                  <option value="assignment">Assignment</option>
                </select>
              </div>
              
              <Input
                label="Exam Name *"
                name="examName"
                value={formData.examName}
                onChange={handleChange}
                required
              />
              
              <Input
                label="Subject *"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
              />
              
              <Input
                label="Marks Obtained *"
                name="marksObtained"
                type="number"
                value={formData.marksObtained}
                onChange={handleChange}
                min="0"
                required
              />
              
              <Input
                label="Total Marks *"
                name="totalMarks"
                type="number"
                value={formData.totalMarks}
                onChange={handleChange}
                min="0"
                required
              />
              
              <div className="md:col-span-2">
                <Input
                  label="Remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Any additional remarks..."
                />
              </div>
            </div>

            <div className="flex space-x-3">
              <Button type="submit" variant="primary">
                {editingResult ? 'Update Result' : 'Add Result'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false)
                  setEditingResult(null)
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                {user.role !== 'student' && (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Class
                    </th>
                  </>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Exam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Marks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                {user.role !== 'student' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {results.map((result) => (
                <tr key={result._id}>
                  {user.role !== 'student' && (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {result.student?.firstName} {result.student?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {result.student?.admissionNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {result.class ? (
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                            {result.class.className} - {result.class.section}
                          </span>
                        ) : (
                          <span className="text-gray-500">Not assigned</span>
                        )}
                      </td>
                    </>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {result.examName}
                    </div>
                    <div className="text-sm text-gray-500 capitalize">
                      {result.examType}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {result.subject}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {result.marksObtained} / {result.totalMarks}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-bold ${result.percentage >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                      {result.percentage?.toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-bold ${getGradeColor(result.grade)}`}>
                      {result.grade}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${result.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {result.published ? 'Published' : 'Draft'}
                    </span>
                    {result.published && result.publishedDate && (
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(result.publishedDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  {user.role !== 'student' && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleEdit(result)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(result._id)}
                        className="text-red-600 hover:text-red-900 ml-2"
                      >
                        Delete
                      </button>
                      {!result.published && (
                        <button
                          onClick={() => handlePublish(result.examName)}
                          className="text-green-600 hover:text-green-900 ml-2"
                        >
                          Publish
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {results.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">📈</div>
            <p className="text-gray-500">No results found</p>
            {user.role !== 'student' && filters.class && (
              <p className="text-sm text-gray-400 mt-2">
                Try changing your filters or add results for this class
              </p>
            )}
          </div>
        )}

        {/* Performance Summary for Students */}
        {user.role === 'student' && results.length > 0 && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">
                  {results.length}
                </div>
                <div className="text-sm text-blue-600">Total Exams</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">
                  {results.filter(r => r.percentage >= 50).length}
                </div>
                <div className="text-sm text-green-600">Passed Exams</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-700">
                  {results.filter(r => r.percentage < 50).length}
                </div>
                <div className="text-sm text-yellow-600">Failed Exams</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-700">
                  {results.length > 0 
                    ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2) + '%'
                    : '0%'
                  }
                </div>
                <div className="text-sm text-purple-600">Average Percentage</div>
              </div>
            </div>
            
            {/* Subject-wise Performance */}
            <div className="mt-6">
              <h4 className="text-md font-medium text-gray-900 mb-3">Subject-wise Performance</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...new Set(results.map(r => r.subject))].map(subject => {
                  const subjectResults = results.filter(r => r.subject === subject)
                  const avgPercentage = subjectResults.length > 0 
                    ? (subjectResults.reduce((sum, r) => sum + r.percentage, 0) / subjectResults.length).toFixed(2)
                    : 0
                  
                  return (
                    <div key={subject} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{subject}</span>
                        <span className={`font-bold ${avgPercentage >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                          {avgPercentage}%
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {subjectResults.length} exam{subjectResults.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

export default Results