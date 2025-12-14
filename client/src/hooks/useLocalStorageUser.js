import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const useLocalStorageUser = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    
    if (!token || !userStr) {
      navigate('/login')
      return
    }
    
    try {
      setUser(JSON.parse(userStr))
    } catch (error) {
      console.error('Error parsing user:', error)
      localStorage.clear()
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  return { user, loading }
}

export default useLocalStorageUser