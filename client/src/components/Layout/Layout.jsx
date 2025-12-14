import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'

const Layout = ({ children }) => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  
  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (error) {
        console.error('Error parsing user:', error)
        navigate('/login')
      }
    }
  }, [navigate])
  
  const handleLogout = () => {
    localStorage.clear()
    navigate('/login')
  }
  
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header user={user} onLogout={handleLogout} />
      
      {/* Main layout with sidebar and content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          ${isSidebarOpen ? 'w-64' : 'w-0'}
          bg-white shadow-lg transition-all duration-300 ease-in-out
          fixed md:relative h-screen overflow-hidden md:overflow-auto
          z-30
        `}>
          <Sidebar user={user} isOpen={isSidebarOpen} />
        </aside>
        
        {/* Mobile sidebar overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        
        {/* Main content */}
        <main className={`
          flex-1 p-4 md:p-8 transition-all duration-300
          ${isSidebarOpen ? 'ml-0 md:ml-0' : 'ml-0'}
        `}>
          {/* Mobile menu button */}
          <button
            onClick={toggleSidebar}
            className="md:hidden fixed top-4 left-4 z-40 p-2 bg-white rounded-lg shadow-lg"
          >
            {isSidebarOpen ? '✕' : '☰'}
          </button>
          
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout