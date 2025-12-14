import { useState } from 'react'
import { Link } from 'react-router-dom'
import Input from '../components/UI/Input.jsx'
import Button from '../components/UI/Button.jsx'
import Card from '../components/UI/Card.jsx'

const Login = () => {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    // CLEAR everything first
    localStorage.clear()
    
    try {
      // DIRECT API CALL - NO middleware
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      console.log('LOGIN RESULT:', data)
      
      if (data.success) {
        // SAVE to localStorage
        localStorage.setItem('token', data.data.token)
        localStorage.setItem('user', JSON.stringify(data.data.user))
        
        console.log('✅ SAVED TO LOCALSTORAGE')
        console.log('Token:', localStorage.getItem('token') ? 'YES' : 'NO')
        console.log('User:', localStorage.getItem('user'))
        
        // IMMEDIATE redirect - NO React Router
        setTimeout(() => {
          if (data.data.user.role === 'teacher') {
            window.location.href = '/teacher-dashboard'
          } else if (data.data.user.role === 'admin') {
            window.location.href = '/dashboard'
          } else if (data.data.user.role === 'student') {
            window.location.href = '/student-dashboard'
          }
        }, 100)
      } else {
        alert('Login failed: ' + data.message)
      }
    } catch (error) {
      console.error('Login error:', error)
      alert('Network error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            School Management System
          </h1>
          <p className="mt-2 text-gray-600">
            Sign in to your account
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="rukhsar@gmail.com"
            />

            <Input
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="rukhsar@gmail.com"
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              <button
                onClick={() => {
                  // Auto-fill teacher credentials
                  setFormData({
                    email: 'rukhsar@gmail.com',
                    password: 'teacher123'
                  })
                }}
                className="text-blue-600 hover:text-blue-500 font-medium"
              >
                Click here to auto-fill teacher credentials
              </button>
            </p>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                Register
              </Link>
            </p>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Test These Credentials</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Teacher:</span>
                <span className="font-medium">rukhsar@gmail.com / teacher123</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Admin:</span>
                <span className="font-medium">admin@school.com / admin123</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Login